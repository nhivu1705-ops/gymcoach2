"use client";

// Nén ảnh ngay trên trình duyệt: cạnh dài tối đa 1024px, JPEG chất lượng 0.8.
// Thêm một bản thumbnail 240px để lưu nhật ký mà không làm đầy bộ nhớ.
export interface Compressed {
  /** Ảnh đầy đủ đã nén, dạng data URL JPEG. */
  dataUrl: string;
  /** Thumbnail nhỏ để hiển thị và lưu nhật ký. */
  thumb: string;
}

function drawScaled(img: CanvasImageSource, w: number, h: number, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ canvas.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export async function compressImage(file: File): Promise<Compressed> {
  const bitmap = await createImageBitmap(file);
  try {
    const full = drawScaled(bitmap, bitmap.width, bitmap.height, 1024);
    const thumbCanvas = drawScaled(full, full.width, full.height, 240);
    return {
      dataUrl: full.toDataURL("image/jpeg", 0.8),
      thumb: thumbCanvas.toDataURL("image/jpeg", 0.7),
    };
  } finally {
    bitmap.close();
  }
}
