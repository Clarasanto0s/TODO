import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowLeftRight, ShieldCheck, UserPlus, Users } from "lucide-react";
import { requireUserContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import AppShell from "../components/AppShell";
import { PageSkeleton } from "../components/PageSkeleton";
import Card from "../components/ui/Card";

type AdminMetrics = {
  total_usuarios: number;
  total_transacoes: number;
  novos_usuarios_7d: number;
};

async function AdminContent() {
  const { user, profile, avatarUrl } = await requireUserContext();

  if (profile.role !== "admin") {
    redirect("/");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_metricas").single();
  const metrics = (data as AdminMetrics | null) ?? {
    total_usuarios: 0,
    total_transacoes: 0,
    novos_usuarios_7d: 0,
  };

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Administração
          </h1>
          <p className="mt-1 text-sm text-muted">
            Métricas agregadas de uso da plataforma.
          </p>
        </div>

        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-xs text-muted"
        >
          <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
          <p>
            Este painel consulta somente contagens agregadas via função protegida no banco, sem acesso a transações ou dados individuais de outros usuários.
          </p>
        </div>

        {error ? (
          <Card>
            <p className="text-sm font-medium text-expense">
              Não foi possível carregar as métricas administrativas.
            </p>
          </Card>
        ) : (
          <section aria-label="Métricas gerais" className="grid gap-4 sm:grid-cols-3">
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted">Usuários cadastrados</h2>
                <Users aria-hidden="true" className="h-4 w-4 text-brand-accent" />
              </div>
              <p className="mt-4 text-3xl font-semibold tabular-nums text-foreground">
                {metrics.total_usuarios}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted">Transações registradas</h2>
                <ArrowLeftRight aria-hidden="true" className="h-4 w-4 text-brand-accent" />
              </div>
              <p className="mt-4 text-3xl font-semibold tabular-nums text-foreground">
                {metrics.total_transacoes}
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted">Novos usuários (7 dias)</h2>
                <UserPlus aria-hidden="true" className="h-4 w-4 text-brand-accent" />
              </div>
              <p className="mt-4 text-3xl font-semibold tabular-nums text-foreground">
                {metrics.novos_usuarios_7d}
              </p>
            </Card>
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}
