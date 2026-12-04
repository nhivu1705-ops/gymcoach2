import { Suspense } from "react";
import { QuestionPageClient } from "@/features/community/QuestionPageClient";

// Chi tiết câu hỏi lấy id từ ?id=; đặt trong Suspense để khung trang vẫn hiển thị ngay
export default function QuestionPage() {
  return (
    <Suspense fallback={null}>
      <QuestionPageClient />
    </Suspense>
  );
}
