type SummaryCardProps = {
  title: string;
  value: number;
  tone: "income" | "expense" | "balance";
};

export default function SummaryCard({ title, value, tone }: SummaryCardProps) {
  const color = tone === "income" ? "text-income" : tone === "expense" || value < 0 ? "text-expense" : "text-brand";
  const symbol = tone === "income" ? "↗" : tone === "expense" ? "↘" : "=";

  return (
    <article className="flex min-h-36 flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-muted">{title}</h3>
        <span aria-hidden="true" className={`flex h-9 w-9 items-center justify-center rounded-xl bg-background text-lg font-semibold ${color}`}>{symbol}</span>
      </div>
      <p className={`text-2xl font-semibold tracking-tight sm:text-3xl ${color}`}>
        {value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </p>
    </article>
  );
}
