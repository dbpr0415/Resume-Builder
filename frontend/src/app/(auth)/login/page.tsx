import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

function LoginFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background-subtle)] px-4 py-12">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-[var(--primary)]" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
