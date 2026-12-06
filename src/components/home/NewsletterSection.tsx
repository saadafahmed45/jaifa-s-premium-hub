"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "homepage" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Please enter a valid email address.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Welcome to the JAIFA Atelier Dispatch.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Unable to connect right now. Please try again.");
    }
  };

  return (
    <section className="w-full border-t border-[#DFC4C8] bg-[#FDF7F5] py-16 md:py-24">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="mx-auto max-w-2xl px-5 text-center sm:px-8"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#9A5665]">
          Private Dispatch
        </span>
        <h2 className="mt-3 font-serif text-3xl sm:text-5xl font-normal text-[#342327]">
          Enter the Atelier Circle
        </h2>
        <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#7D6368]">
          Receive early access to numbered Jamdani monographs, Dhaka trunk show
          invitations, and seasonal releases — along with a 10% welcome privilege.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row sm:gap-0"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            aria-label="Email address"
            className="flex-1 border border-[#DFC4C8] bg-[#FFFFFF] px-5 py-3.5 text-sm text-[#342327] placeholder:text-[#7D6368] focus:border-[#342327] focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center justify-center gap-2 bg-[#342327] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FDF7F5] transition-colors hover:bg-[#9A5665] disabled:opacity-60"
          >
            <span>{status === "loading" ? "Inscribing..." : "Subscribe"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {feedback && (
          <div
            className={`mt-4 inline-flex items-center gap-2 text-xs ${
              status === "error" ? "text-[#9A5665]" : "text-[#342327]"
            }`}
          >
            {status === "success" && <Check className="h-3.5 w-3.5 text-[#9A5665]" />}
            <span>{feedback}</span>
          </div>
        )}
      </motion.div>
    </section>
  );
}
