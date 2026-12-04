# Sinh video mẫu bài tập bằng AI (0 đồng)

Pipeline: **Wan2.1 T2V 1.3B** tạo clip → **MediaPipe Pose** chấm (đủ khớp, không đứng yên, không tối) → **FFmpeg** cắt 5 giây, bỏ tiếng, nén H.264 dưới 1 MB → copy vào `public/videos/<id>.mp4`. Sau đó script `scripts/sync-demo-videos.mjs` tự nhận file khi dev/build.

## Các file
- `demo_videos.ipynb`: notebook chạy trên Colab T4. Mở bằng Colab (File → Upload notebook, hoặc mở từ GitHub).
- `generate_demo_videos.py`: vòng lặp chính, có tiếp tục được (manifest.json).
- `demo_video_lib.py`: hàm thuần (dựng prompt, chọn bài, chấm clip). Có test trong `test_demo_video_lib.py`.
- `prompts.json`: mô tả chung (`style`) và động tác từng bài (`exercises`). Id phải khớp `src/data/exercises.ts`, có test kiểm tra điều này.

## Chạy
1. Colab: Runtime → Change runtime type → **T4 GPU**. Chạy các ô theo thứ tự.
2. Kết quả và `manifest.json` nằm ở `MyDrive/gymcoach-demo/`. Chạy lại: bài `passed` được bỏ qua.
3. Tải zip, giải nén, chép `<id>.mp4` vào `public/videos/`, commit và push.

Kiểm tra logic không cần GPU:
```bash
cd scripts/demo-video && python3 -m unittest -v test_demo_video_lib
```

## Lưu ý khi chạy lần đầu
- Model T2V không có ảnh gốc, nên nhân vật chỉ giống nhau nhờ mô tả chung và seed cố định. Không đảm bảo một người y hệt giữa các bài.
- Nếu clip ra toàn màu đen hoặc nhiễu, đổi `--dtype bfloat16` (T4 chạy chậm hơn) hoặc giảm `--steps`. Đừng dùng float32, dễ tràn VRAM.
- Ngưỡng chấm (`MIN_MOTION`, `MIN_POSE_RATIO`, `MIN_BRIGHTNESS`) nằm trong `demo_video_lib.py`. Chỉnh sau khi xem vài clip thực tế.
- Bài chuyển động nhanh (burpee, mountain climber, high knees) dễ bị loại. Đó là bình thường, cứ để `failed` và xem lại.
- Mỗi bài tối đa 3 seed. Bài không đạt sẽ có lý do trong manifest.
