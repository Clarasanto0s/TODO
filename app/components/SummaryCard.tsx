import { ArrowDownRight, ArrowUpRight, Scale } from "lucide-react";
import { formatarMoeda } from "../format";
import Card from "./ui/Card";

type SummaryCardProps = {
  title: string;
  valueCents: number;
  tone: "income" | "expense" | "balance";
};

export default function SummaryCard({ title, valueCents, tone }: SummaryCardProps) {
  const color =
    tone === "income"
      ? "text-income"
      : tone === "expense" || valueCents < 0
        ? "text-expense"
        : "text-brand-accent";

  const Icon =
    tone === "income"
      ? ArrowUpRight
      : tone === "expense"
        ? ArrowDownRight
        : Scale;

  return (
    <Card className="flex min-h-32 flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-muted">{title}</h3>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-background ${color}`}>
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
      <p className={`mt-4 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl ${color}`}>
        {formatarMoeda(valueCents)}
      </p>
    </Card>
  );
}
