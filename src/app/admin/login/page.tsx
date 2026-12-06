import { Suspense } from "react";
import { hasGoogleOAuth } from "@/auth";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = {
  title: "Atelier Admin Login",
  description: "Sign in to the JAIFA Atelier Admin Studio.",
};

export default function AdminLoginPage() {
  const demoAuthEnabled = process.env.ENABLE_DEMO_AUTH !== "false";

  return (
    <Suspense
      fallback={
        <div className="p-20 text-center text-sm text-[#7D6368]">
          Loading admin sign in...
        </div>
      }
    >
      <SignInForm
        googleEnabled={hasGoogleOAuth}
        demoAuthEnabled={demoAuthEnabled}
        mode="admin"
        defaultCallbackUrl="/admin"
      />
    </Suspense>
  );
}
