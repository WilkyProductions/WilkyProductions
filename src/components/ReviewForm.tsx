"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

const SERVICES = ["Videography", "Photography", "Website Design", "Graphic / Logo Design", "Other"];

const STAR_PATH = "M10 1.5 12.4 7 18.5 7.6 13.9 11.6 15.3 17.5 10 14.3 4.7 17.5 6.1 11.6 1.5 7.6 7.6 7 Z";

function StarPicker({
  rating,
  hover,
  onPick,
  onHover,
}: {
  rating: number;
  hover: number;
  onPick: (n: number) => void;
  onHover: (n: number) => void;
}) {
  const active = hover || rating;
  return (
    <div className="flex gap-1" onMouseLeave={() => onHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onPick(n)}
          onMouseEnter={() => onHover(n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          className="transition-transform hover:scale-110"
        >
          <svg
            viewBox="0 0 20 20"
            className={`h-10 w-10 transition-colors sm:h-12 sm:w-12 ${
              n <= active
                ? "fill-accent text-accent drop-shadow-[0_0_6px_rgba(34,182,242,0.5)]"
                : "fill-none text-text-secondary"
            }`}
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d={STAR_PATH} />
          </svg>
        </button>
      ))}
    </div>
  );
}

export default function ReviewForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [formError, setFormError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (rating === 0) {
      setFormError("Pick a star rating before submitting.");
      return;
    }
    setFormError("");

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name")?.toString() ?? "",
      company: data.get("company")?.toString() ?? "",
      rating: String(rating),
      service: data.get("service")?.toString() ?? "",
      quote: data.get("quote")?.toString() ?? "",
    };

    setStatus("sending");

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Request failed");

      setStatus("sent");
      form.reset();
      setRating(0);
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="relative overflow-hidden rounded-sm border border-accent bg-surface-2 p-8 text-center shadow-[0_0_30px_rgba(34,182,242,0.15)]">
        <div className="flex justify-center gap-1 text-accent">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} viewBox="0 0 20 20" className="h-8 w-8 fill-current">
              <path d={STAR_PATH} />
            </svg>
          ))}
        </div>
        <p className="mt-4 font-display text-2xl uppercase tracking-wide text-accent">Thank you!</p>
        <p className="mt-3 text-sm text-text-secondary">
          Your review has been submitted. I really appreciate you taking the time to share your experience.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-sm border border-border bg-surface-2 p-6 shadow-[0_0_40px_rgba(34,182,242,0.08)] sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative grid gap-6">
        <div className="flex flex-col items-center gap-2 border-b border-border pb-6 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
            How would you rate us?
          </span>
          <StarPicker rating={rating} hover={hoverRating} onPick={setRating} onHover={setHoverRating} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Your name
            <input
              name="name"
              type="text"
              required
              className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Company name (optional)
            <input
              name="company"
              type="text"
              className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Service you used
          </span>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((svc, i) => (
              <div key={svc}>
                <input
                  type="radio"
                  name="service"
                  id={`svc-${svc}`}
                  value={svc}
                  defaultChecked={i === 0}
                  className="peer sr-only"
                />
                <label
                  htmlFor={`svc-${svc}`}
                  className="block cursor-pointer rounded-full border border-border px-4 py-1.5 text-sm text-text-secondary transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-black peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 hover:border-accent hover:text-foreground"
                >
                  {svc}
                </label>
              </div>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
          Your review
          <textarea
            name="quote"
            rows={5}
            required
            placeholder="Tell us about your experience working together."
            className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
          />
        </label>

        {formError && <p className="text-sm text-accent">{formError}</p>}

        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-sm bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-wide text-black transition-all hover:scale-[1.02] hover:bg-accent-dark disabled:scale-100 disabled:opacity-60"
        >
          {status === "sending" ? "Submitting…" : "Submit review"}
        </button>

        {status === "error" && (
          <p className="text-sm text-text-secondary">
            Something went wrong submitting that. Email {site.email} directly instead.
          </p>
        )}
      </div>
    </form>
  );
}
