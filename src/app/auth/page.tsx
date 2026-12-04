import { Suspense } from "react";
import { AuthApp } from "@/features/auth/AuthApp";

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthApp />
    </Suspense>
  );
}
