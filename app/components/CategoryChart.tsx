"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { formatarMoeda } from "../format";
import Card from "./ui/Card";
import EmptyState from "./ui/EmptyState";

export type CategoryTotalItem = {
  categoria: string;
  totalCentavos: number;
};

type CategoryChartProps = {
  items: CategoryTotalItem[];
  title: string;
  barColor?: string;
};

export default function CategoryChart({
  items,
  title,
  barColor = "#0F3D7A",
}: CategoryChartProps) {
  const chartData = items.map((item) => ({
    categoria: item.categoria,
    totalCentavos: item.totalCentavos,
    totalReais: Number((item.totalCentavos / 100).toFixed(2)),
  }));

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted">Distribuição por categoria no filtro atual.</p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Sem dados para exibir"
          description="Adicione transações ou ajuste os filtros para visualizar os totais."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="h-64 w-full lg:col-span-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis
                  dataKey="categoria"
                  tick={{ fontSize: 12, fill: "var(--muted)" }}
                  axisLine={{ stroke: "var(--line)" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--muted)" }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                  tickFormatter={(value: number) => `R$ ${value}`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatarMoeda(Math.round(Number(value ?? 0) * 100)),
                    "Total",
                  ]}
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--line)",
                    borderRadius: "12px",
                    color: "var(--foreground)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="totalReais" fill={barColor} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <ul className="flex flex-col justify-center gap-2.5 lg:col-span-2">
            {items.map((item) => (
              <li
                key={item.categoria}
                className="flex items-center justify-between rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-foreground">{item.categoria}</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {formatarMoeda(item.totalCentavos)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
