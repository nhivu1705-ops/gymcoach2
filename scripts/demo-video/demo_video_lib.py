"""Hàm thuần cho pipeline video mẫu: dựng prompt, chọn bài cần làm, chấm clip, cập nhật manifest.

Không import torch, diffusers hay mediapipe ở đây, nên test được trên máy thường (xem test_demo_video_lib.py).
"""
import json
from typing import Iterable

# Chỉ số khớp MediaPipe Pose: vai 11/12, hông 23/24, gối 25/26, cổ chân 27/28.
# Ngưỡng 0.5 giống app (src/lib/pose): khớp dưới 0.5 coi như không thấy.
MIN_VISIBILITY = 0.5
CORE_LANDMARK_PAIRS = ((11, 12), (23, 24), (25, 26), (27, 28))
# Tỷ lệ frame mà mỗi cặp khớp đều thấy (ít nhất một bên) để clip được nhận.
MIN_POSE_RATIO = 0.8
# Clip đứng yên hoặc quá tối là lỗi sinh, không phải động tác.
MIN_MOTION = 1.5  # độ lệch trung bình mức xám (0–255) giữa frame liên tiếp
MIN_BRIGHTNESS = 15.0
# Clip 5 giây nén H.264 dưới mức này để repo nhẹ.
MAX_FILE_BYTES = 1_000_000


def build_prompt(style: str, movement: str, view: str) -> str:
    camera = "Side-on camera at waist height." if view == "side" else "Front-facing camera at waist height."
    return f"{style} {camera} Action: {movement}."


def plan_jobs(ids: Iterable[str], done: set[str]) -> list[str]:
    """Các id cần làm, giữ nguyên thứ tự, bỏ những id đã đạt chuẩn."""
    return [i for i in ids if i not in done]


def visible_pair(vis: dict[int, float], pair: tuple[int, int]) -> bool:
    return any(vis.get(idx, 0.0) >= MIN_VISIBILITY for idx in pair)


def pose_ratio(frames_vis: list[dict[int, float]]) -> float:
    """Tỷ lệ frame mà đủ mọi cặp khớp lõi đều thấy. Không có frame thì trả 0."""
    if not frames_vis:
        return 0.0
    ok = sum(1 for vis in frames_vis if all(visible_pair(vis, p) for p in CORE_LANDMARK_PAIRS))
    return ok / len(frames_vis)


def motion_score(gray_frames: list[list[float]]) -> float:
    """Độ lệch trung bình giữa các frame liên tiếp, đã lấy mẫu thưa. Clip tĩnh cho gần 0."""
    if len(gray_frames) < 2:
        return 0.0
    diffs = []
    for a, b in zip(gray_frames, gray_frames[1:]):
        n = min(len(a), len(b))
        if n == 0:
            continue
        diffs.append(sum(abs(a[i] - b[i]) for i in range(n)) / n)
    return sum(diffs) / len(diffs) if diffs else 0.0


def accept_clip(pose: float, motion: float, brightness: float) -> tuple[bool, str]:
    if brightness < MIN_BRIGHTNESS:
        return False, "quá tối hoặc đen"
    if motion < MIN_MOTION:
        return False, "gần như đứng yên"
    if pose < MIN_POSE_RATIO:
        return False, f"thiếu khớp ({pose:.0%} frame đủ khớp, cần {MIN_POSE_RATIO:.0%})"
    return True, "đạt"


def update_manifest(manifest: dict, exercise_id: str, status: str, seed: int | None, reason: str, size_bytes: int | None = None) -> dict:
    """Trả về manifest mới, không sửa đối tượng đầu vào."""
    entry = {"status": status, "seed": seed, "reason": reason}
    if size_bytes is not None:
        entry["sizeBytes"] = size_bytes
    return {**manifest, exercise_id: entry}


def is_done(manifest: dict, exercise_id: str) -> bool:
    return manifest.get(exercise_id, {}).get("status") == "passed"


def load_prompts(path: str) -> dict:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    if "style" not in data or "exercises" not in data:
        raise ValueError("prompts.json thiếu trường style hoặc exercises")
    return data
