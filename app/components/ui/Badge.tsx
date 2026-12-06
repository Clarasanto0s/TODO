import type { ReactNode } from "react";

type BadgeTone = "neutral" | "income" | "expense" | "warning" | "brand";

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
};

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-background text-muted border-line",
  income: "bg-income/10 text-income border-income/25",
  expense: "bg-expense/10 text-expense border-expense/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  brand: "bg-brand/10 text-brand-accent border-brand/25",
};

export default function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
