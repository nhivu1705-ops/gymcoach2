// Nhận diện người tập đang quay chính diện, nghiêng hay quay ngang (side).
// Ý tưởng theo IronM: tỉ lệ khoảng cách hai vai / độ dài thân.
// Chính diện: hai vai tách xa nhau nên tỉ lệ lớn. Quay ngang: hai vai chồng lên nhau nên tỉ lệ nhỏ.
// Hạn chế: tọa độ chuẩn hoá theo cả chiều rộng và chiều cao ảnh nên tỉ lệ hơi lệch với ảnh không vuông.
// Ngưỡng là kinh nghiệm, chưa kiểm chứng trên video thật.
import { getJoint, type Landmarks } from "./landmarks";
import { distance, type Point } from "./math";

export type BodyView = "front" | "side" | "slant";

/** Tỉ lệ vai/thân trên mức này là chính diện. Kinh nghiệm, chưa kiểm chứng video. */
export const FRONT_MIN_RATIO = 0.45;
/** Tỉ lệ vai/thân dưới mức này là quay ngang. Kinh nghiệm, chưa kiểm chứng video. */
export const SIDE_MAX_RATIO = 0.28;

const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/**
 * Hướng người tập đang quay về phía camera. Trả về null khi thiếu khớp (cần đủ hai vai và hai hông,
 * vì thiếu một bên thì không biết khoảng cách vai thật).
 */
export function bodyViewOf(lm: Landmarks): BodyView | null {
  const lShoulder = getJoint(lm, "shoulder", "left");
  const rShoulder = getJoint(lm, "shoulder", "right");
  const lHip = getJoint(lm, "hip", "left");
  const rHip = getJoint(lm, "hip", "right");
  if (!lShoulder || !rShoulder || !lHip || !rHip) return null;

  const torso = distance(mid(lShoulder, rShoulder), mid(lHip, rHip));
  if (torso === 0) return null;
  const ratio = distance(lShoulder, rShoulder) / torso;

  if (ratio > FRONT_MIN_RATIO) return "front";
  if (ratio < SIDE_MAX_RATIO) return "side";
  return "slant";
}
