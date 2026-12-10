import { redirect } from "next/navigation";

// Góc chuyên gia đã gộp vào trang chat: các câu hỏi mẫu nằm ngay trong hội thoại.
export default function ExpertPage() {
  redirect("/chat");
}
