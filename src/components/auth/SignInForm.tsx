"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Shield } from "lucide-react";

interface SignInFormProps {
  googleEnabled: boolean;
  demoAuthEnabled: boolean;
  mode?: "client" | "admin";
  defaultCallbackUrl?: string;
}

export function SignInForm({
  googleEnabled,
  demoAuthEnabled,
  mode = "client",
  defaultCallbackUrl,
}: SignInFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitCallback = searchParams.get("callbackUrl");
  const fallbackCallback =
    explicitCallback || defaultCallbackUrl || (mode === "admin" ? "/admin" : "/account");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogle = async () => {
    if (!googleEnabled) {
      setError(
        "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local or sign in below."
      );
      return;
    }
    setLoading(true);
    await signIn("google", { callbackUrl: fallbackCallback });
  };

  const submitLogin = async (loginEmail: string, loginPassword: string, loginName = "") => {
    setError("");
    setLoading(true);

    const targetUrl =
      explicitCallback ||
      defaultCallbackUrl ||
      (loginEmail.trim().toLowerCase() === "atelier@jaifafashion.com"
        ? "/admin"
        : fallbackCallback);

    const res = await signIn("credentials", {
      email: loginEmail,
      password: loginPassword,
      name: loginName,
      redirect: false,
      callbackUrl: targetUrl,
    });

    if (res?.error) {
      setError("Invalid email or password. Please verify your Atelier credentials.");
      setLoading(false);
      return;
    }

    router.push(targetUrl);
    router.refresh();
  };

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(email, password, name);
  };

  const handleDemoAdminLogin = async () => {
    setEmail("atelier@jaifafashion.com");
    setPassword("JaifaAtelier2026!");
    await submitLogin("atelier@jaifafashion.com", "JaifaAtelier2026!", "JAIFA Atelier Director");
  };

  const isAdminMode = mode === "admin";

  return (
    <div className="mx-auto flex min-h-[72vh] max-w-lg items-center px-5 py-12">
      <div className="w-full border border-[#DFC4C8] bg-[#FFFFFF] p-8 sm:p-11">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
            {isAdminMode && <Shield className="h-3 w-3" />}
            <span>{isAdminMode ? "Atelier Director Console" : "JAIFA Client & Atelier Access"}</span>
          </span>
          <h1 className="mt-2 font-serif text-4xl font-normal text-[#342327]">
            {isAdminMode ? "Admin Sign In" : "Welcome Back"}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#7D6368]">
            {isAdminMode
              ? "Sign in with an authorized Atelier Director email to manage collections, MongoDB image assets, and client orders."
              : "Sign in with Google or email to synchronize your wishlist, bespoke measurements, and order archive."}
          </p>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-3 border border-[#342327] bg-[#FDF7F5] py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#342327] transition-colors hover:bg-[#342327] hover:text-[#FDF7F5] disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81"
            />
          </svg>
          <span>
            {googleEnabled
              ? "Continue with Google"
              : "Continue with Google (Add Keys in .env.local)"}
          </span>
        </button>

        {demoAuthEnabled && (
          <>
            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#DFC4C8]" />
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                {isAdminMode ? "Admin Credentials" : "Or Atelier Email"}
              </span>
              <div className="h-px flex-1 bg-[#DFC4C8]" />
            </div>

            {error && (
              <div className="mb-4 border border-[#9A5665] bg-[#9A5665]/10 px-3 py-2 text-xs text-[#9A5665]">
                {error}
              </div>
            )}

            <form onSubmit={handleCredentials} className="space-y-4">
              {!isAdminMode && (
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                    Full Name (For New Accounts)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Samira Rahman"
                    className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm focus:border-[#342327] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  {isAdminMode ? "Admin Email *" : "Email Address *"}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminMode ? "atelier@jaifafashion.com" : "client@jaifafashion.com"}
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[#7D6368]">
                  Password *
                </label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full border border-[#DFC4C8] bg-[#FDF7F5] px-3.5 py-2.5 text-sm focus:border-[#342327] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 bg-[#342327] py-3.5 text-xs font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665] disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {loading
                    ? "Signing In..."
                    : isAdminMode
                    ? "Sign In to Admin Studio"
                    : "Sign In / Create Account"}
                </span>
              </button>
            </form>

            {/* Preview Admin Quick Access */}
            <div className="mt-6 border border-[#DFC4C8] bg-[#F4E1E3]/45 p-4 text-[11px] leading-relaxed text-[#342327]/85">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <strong className="uppercase tracking-[0.14em] text-[#9A5665]">
                    Preview Admin Credentials
                  </strong>
                  <p className="mt-1">
                    Email: <code className="text-[#342327]">atelier@jaifafashion.com</code>
                    <br />
                    Password: <code className="text-[#342327]">JaifaAtelier2026!</code>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoAdminLogin}
                  className="shrink-0 border border-[#342327] bg-[#FFFFFF] px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#342327] transition-colors hover:bg-[#342327] hover:text-[#FDF7F5]"
                >
                  One-Click Admin Sign In
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
