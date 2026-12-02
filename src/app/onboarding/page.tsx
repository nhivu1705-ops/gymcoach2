import { PageHeader } from "@/components/ui/PageHeader";
import { OnboardingWizard } from "@/features/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  return (
    <>
      <PageHeader eyebrow="Làm quen" title="Cá nhân hoá lịch tập" description="Vài câu ngắn để app chọn mục tiêu và bài tập phù hợp với bạn." />
      <OnboardingWizard />
    </>
  );
}
