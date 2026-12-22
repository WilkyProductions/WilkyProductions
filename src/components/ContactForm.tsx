"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

const PROJECT_TYPES = ["Videography", "Photography", "Website Design", "Graphic / Logo Design", "Other"];

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: data.get("name")?.toString() ?? "",
      email: data.get("email")?.toString() ?? "",
      projectType: data.get("projectType")?.toString() ?? "",
      message: data.get("message")?.toString() ?? "",
    };

    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Request failed");

      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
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
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Name
            <input
              name="name"
              type="text"
              required
              className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </label>
          <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Email
            <input
              name="email"
              type="email"
              required
              className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
            Project type
          </span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_TYPES.map((type, i) => (
              <div key={type}>
                <input
                  type="radio"
                  name="projectType"
                  id={`type-${type}`}
                  value={type}
                  defaultChecked={i === 0}
                  className="peer sr-only"
                />
                <label
                  htmlFor={`type-${type}`}
                  className="block cursor-pointer rounded-full border border-border px-4 py-1.5 text-sm text-text-secondary transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-black peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 hover:border-accent hover:text-foreground"
                >
                  {type}
                </label>
              </div>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-widest text-text-secondary">
          Tell me about your project
          <textarea
            name="message"
            rows={5}
            required
            className="rounded-sm border border-border bg-surface px-3 py-2.5 text-sm font-normal normal-case tracking-normal text-foreground outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/30"
          />
        </label>

        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-sm bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-wide text-black transition-all hover:scale-[1.02] hover:bg-accent-dark disabled:scale-100 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Send"}
        </button>

        {status === "sent" && (
          <p className="text-sm text-accent">
            Message received. I will get back to you shortly to discuss your project!
          </p>
        )}
        {status === "error" && (
          <p className="text-sm text-text-secondary">
            Something went wrong sending that. Email {site.email} directly instead.
          </p>
        )}
      </div>
    </form>
  );
}
