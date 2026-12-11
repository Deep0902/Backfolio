import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

// hidden page: keep it out of search results
export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function LoginPage() {
  return (
    <div className="mx-auto mt-16 max-w-sm rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="mb-1 text-xl font-semibold">Sign in</h1>
      <p className="mb-5 text-sm text-gray-500">Sign in to trade and track your portfolio.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
