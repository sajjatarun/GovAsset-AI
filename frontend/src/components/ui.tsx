import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";

export function Button({ className, variant = "primary", ...props }: ComponentProps<"button"> & { variant?: "primary" | "muted" }) {
  return <button className={clsx(variant === "primary" ? "btn-primary" : "btn-muted", className)} {...props} />;
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1"><span className="label">{label}</span>{children}</label>;
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return <div className="panel p-4"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p></div>;
}
