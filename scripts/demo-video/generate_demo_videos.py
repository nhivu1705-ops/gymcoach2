"""Sinh video mẫu bài tập bằng Wan2.1 T2V 1.3B, lọc bằng MediaPipe Pose, nén bằng FFmpeg.

Chạy trên Google Colab GPU T4 (xem demo_videos.ipynb). Có tiếp tục được: bài đã đạt chuẩn trong manifest.json
thì bỏ qua khi chạy lại. Kết quả nằm ở out-dir (nên là thư mục Google Drive).

Chưa được kiểm chứng trên GPU thật trong phiên làm việc này; xem README để biết cách kiểm tra lần đầu.
"""
import argparse
import gc
import json
import os
import shutil
import subprocess
import sys

import demo_video_lib as lib

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_PROMPTS = os.path.join(HERE, "prompts.json")
# Wan2.1 1.3B là bản nhỏ nhất vừa 15GB VRAM của T4. Bản 14B không chạy nổi trên T4.
DEFAULT_MODEL = "Wan-AI/Wan2.1-T2V-1.3B-Diffusers"
WIDTH, HEIGHT = 480, 832  # dọc 9:16 cho điện thoại, bội số 16 theo yêu cầu của Wan
NUM_FRAMES = 81           # 4n+1; ở 16 fps là khoảng 5 giây
FPS = 16
CLIP_SECONDS = 5


def parse_args(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--prompts", default=DEFAULT_PROMPTS)
    p.add_argument("--models", default=os.path.join(HERE, "..", "..", "public", "models", "pose_landmarker_lite.task"))
    p.add_argument("--out-dir", required=True, help="Thư mục lưu kết quả và manifest.json (nên là Google Drive)")
    p.add_argument("--public-dir", default=None, help="Nếu có, copy clip đạt chuẩn sang đây (public/videos của repo)")
    p.add_argument("--model-id", default=DEFAULT_MODEL)
    p.add_argument("--dtype", default="float16", choices=["float16", "bfloat16", "float32"])
    p.add_argument("--steps", type=int, default=30)
    p.add_argument("--guidance", type=float, default=5.0)
    p.add_argument("--max-tries", type=int, default=3, help="Số seed thử lại cho một bài trước khi đánh dấu failed")
    p.add_argument("--only", nargs="*", default=None, help="Chỉ làm các id này")
    p.add_argument("--dry-run", action="store_true", help="Chỉ in kế hoạch, không tải model")
    return p.parse_args(argv)


def load_manifest(path):
    if not os.path.exists(path):
        return {}
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_manifest(path, manifest):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    os.replace(tmp, path)  # ghi tạm rồi đổi tên, để Colab ngắt giữa chừng không làm hỏng file


def to_uint8(frame):
    """Wan trả frame float trong khoảng 0–1 khi output_type là np; đổi về uint8 0–255 trước khi chấm."""
    import numpy as np

    arr = np.asarray(frame)
    if arr.dtype != np.uint8:
        arr = (np.clip(arr, 0.0, 1.0) * 255.0).round().astype(np.uint8)
    return arr


def check_clip(frames_rgb, landmarker_path):
    """Chấm các frame (list numpy HWC uint8). Trả về (ok, lý do)."""
    import mediapipe as mp
    import numpy as np

    BaseOptions = mp.tasks.BaseOptions
    PoseLandmarker = mp.tasks.vision.PoseLandmarker
    PoseLandmarkerOptions = mp.tasks.vision.PoseLandmarkerOptions
    VisionRunningMode = mp.tasks.vision.RunningMode
    options = PoseLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=landmarker_path),
        running_mode=VisionRunningMode.IMAGE,
        num_poses=1,
    )
    step = max(1, len(frames_rgb) // 16)  # lấy khoảng 16 frame để chấm, đủ nhanh
    sampled = frames_rgb[::step]
    vis_rows = []
    gray_rows = []
    brightness = []
    with PoseLandmarker.create_from_options(options) as landmarker:
        for frame in sampled:
            arr = to_uint8(frame)
            gray = arr.mean(axis=2)
            brightness.append(float(gray.mean()))
            gray_rows.append(gray[::8, ::8].ravel().tolist())
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=arr)
            result = landmarker.detect(image)
            if result.pose_landmarks:
                lms = result.pose_landmarks[0]
                vis_rows.append({i: float(lm.visibility) for i, lm in enumerate(lms)})
            else:
                vis_rows.append({})
    pose = lib.pose_ratio(vis_rows)
    motion = lib.motion_score(gray_rows)
    bright = sum(brightness) / len(brightness) if brightness else 0.0
    return lib.accept_clip(pose, motion, bright)


def encode(raw_mp4, out_mp4):
    """Cắt 5 giây, bỏ tiếng, nén H.264 dưới 1 MB. Thử CRF cao hơn nếu còn quá lớn."""
    for crf in (30, 34, 38):
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error", "-i", raw_mp4,
            "-t", str(CLIP_SECONDS), "-an",
            "-vf", f"scale={WIDTH}:{HEIGHT}",
            "-c:v", "libx264", "-preset", "slow", "-crf", str(crf),
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            out_mp4,
        ]
        subprocess.run(cmd, check=True)
        size = os.path.getsize(out_mp4)
        if size <= lib.MAX_FILE_BYTES:
            return size, crf
    return size, crf


def build_pipeline(args):
    import torch
    from diffusers import AutoencoderKLWan, WanPipeline

    dtype = {"float16": torch.float16, "bfloat16": torch.bfloat16, "float32": torch.float32}[args.dtype]
    # VAE chạy float32 cho ổn định, tránh ảnh đen khi dùng float16.
    vae = AutoencoderKLWan.from_pretrained(args.model_id, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanPipeline.from_pretrained(args.model_id, vae=vae, torch_dtype=dtype)
    pipe.enable_model_cpu_offload()  # chỉ giữ một phần model trên GPU, tránh tràn VRAM
    pipe.vae.enable_tiling()
    pipe.vae.enable_slicing()
    return pipe


def generate_one(pipe, args, prompt, seed, raw_path):
    import torch
    from diffusers.utils import export_to_video

    generator = torch.Generator("cuda").manual_seed(seed)
    output = pipe(
        prompt=prompt,
        negative_prompt="blurry, distorted limbs, extra limbs, deformed hands, text, watermark, low quality, static, still image",
        height=HEIGHT,
        width=WIDTH,
        num_frames=NUM_FRAMES,
        guidance_scale=args.guidance,
        num_inference_steps=args.steps,
        generator=generator,
    ).frames[0]
    export_to_video(output, raw_path, fps=FPS)
    return output


def run(args):
    prompts = lib.load_prompts(args.prompts)
    style = prompts["style"]
    exercises = prompts["exercises"]
    os.makedirs(args.out_dir, exist_ok=True)
    manifest_path = os.path.join(args.out_dir, "manifest.json")
    manifest = load_manifest(manifest_path)

    ids = [i for i in exercises if args.only is None or i in args.only]
    jobs = lib.plan_jobs(ids, {i for i in ids if lib.is_done(manifest, i)})
    print(f"Tổng {len(ids)} bài, còn {len(jobs)} bài cần làm: {', '.join(jobs) or '(không có)'}")
    if args.dry_run or not jobs:
        return 0

    if not os.path.exists(args.models):
        raise SystemExit(f"Không thấy model MediaPipe: {args.models}")
    pipe = build_pipeline(args)
    failed = []

    for exercise_id in jobs:
        spec = exercises[exercise_id]
        prompt = lib.build_prompt(style, spec["movement"], spec["view"])
        out_mp4 = os.path.join(args.out_dir, f"{exercise_id}.mp4")
        passed = False
        for attempt in range(args.max_tries):
            seed = 1000 + attempt * 97  # seed cố định theo lần thử để kết quả lặp lại được
            raw = os.path.join(args.out_dir, f"_raw_{exercise_id}.mp4")
            print(f"[{exercise_id}] thử {attempt + 1}/{args.max_tries}, seed {seed}")
            frames = generate_one(pipe, args, prompt, seed, raw)
            ok, reason = check_clip(frames, args.models)
            print(f"  kiểm tra: {reason}")
            del frames
            gc.collect()
            if ok:
                size, crf = encode(raw, out_mp4)
                print(f"  đạt, {size / 1024:.0f} KB (CRF {crf})")
                manifest = lib.update_manifest(manifest, exercise_id, "passed", seed, reason, size)
                passed = True
                os.remove(raw)
                break
            manifest = lib.update_manifest(manifest, exercise_id, "retrying", seed, reason)
            save_manifest(manifest_path, manifest)
            if os.path.exists(raw):
                os.remove(raw)
            try:
                import torch
                torch.cuda.empty_cache()
            except Exception:
                pass

        if not passed:
            failed.append(exercise_id)
            manifest = lib.update_manifest(manifest, exercise_id, "failed", None, f"không đạt sau {args.max_tries} lần thử")
        save_manifest(manifest_path, manifest)
        if passed and args.public_dir:
            os.makedirs(args.public_dir, exist_ok=True)
            shutil.copy(out_mp4, os.path.join(args.public_dir, f"{exercise_id}.mp4"))
        try:
            import torch
            torch.cuda.empty_cache()
        except Exception:
            pass
        gc.collect()

    done = sum(1 for i in ids if lib.is_done(load_manifest(manifest_path), i))
    print(f"Xong. Đạt {done}/{len(ids)}. Cần xem lại: {', '.join(failed) or 'không có'}")
    return 0


if __name__ == "__main__":
    sys.exit(run(parse_args()))
