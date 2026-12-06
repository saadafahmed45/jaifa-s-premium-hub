import { Suspense } from "react";
import { hasGoogleOAuth } from "@/auth";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata = {
  title: "Sign In",
  description: "Sign in to JAIFA Atelier with Google OAuth or email.",
};

export default function SignInPage() {
  const demoAuthEnabled = process.env.ENABLE_DEMO_AUTH !== "false";

  return (
    <Suspense
      fallback={
        <div className="p-20 text-center text-sm text-[#7D6368]">
          Loading sign in...
        </div>
      }
    >
      <SignInForm
        googleEnabled={hasGoogleOAuth}
        demoAuthEnabled={demoAuthEnabled}
        mode="client"
      />
    </Suspense>
  );
}
