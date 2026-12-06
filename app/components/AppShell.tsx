"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
} from "lucide-react";
import type { Perfil } from "@/app/types";
import { createClient } from "@/lib/supabase/client";
import Avatar from "./ui/Avatar";
import ThemeToggle from "./ThemeToggle";

type AppShellProps = {
  profile: Perfil;
  email: string;
  avatarUrl: string | null;
  children: ReactNode;
};

type NavItem = {
  href: string;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
};

const BASE_NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Visão geral", shortLabel: "Resumo", icon: LayoutDashboard },
  { href: "/transacoes", label: "Transações", shortLabel: "Extrato", icon: ArrowLeftRight },
  { href: "/metas", label: "Metas", shortLabel: "Metas", icon: Target },
  { href: "/mercado", label: "Mercado", shortLabel: "Mercado", icon: TrendingUp },
  { href: "/perfil", label: "Perfil", shortLabel: "Perfil", icon: User },
];

export default function AppShell({ profile, email, avatarUrl, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const navItems: NavItem[] =
    profile.role === "admin"
      ? [
          ...BASE_NAV_ITEMS,
          { href: "/admin", label: "Admin", shortLabel: "Admin", icon: ShieldCheck },
        ]
      : BASE_NAV_ITEMS;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-line md:bg-surface md:sticky md:top-0 md:h-screen">
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                href="/"
                className="text-xl font-semibold tracking-wide text-brand-accent focus-visible:outline-2 focus-visible:outline-brand-accent"
              >
                TODO
              </Link>
              <p className="mt-0.5 text-xs text-muted">Controle financeiro pessoal</p>
            </div>
            <ThemeToggle />
          </div>

          <nav aria-label="Navegação principal" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                    active
                      ? "bg-brand text-white"
                      : "text-muted hover:bg-background hover:text-foreground"
                  }`}
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-line p-4">
          <div className="flex items-center gap-3">
            <Avatar src={avatarUrl} name={profile.nome} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{profile.nome}</p>
              <p className="truncate text-xs text-muted">{email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-muted transition duration-150 hover:bg-background hover:text-expense focus-visible:outline-2 focus-visible:outline-brand-accent disabled:opacity-60 cursor-pointer"
          >
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{signingOut ? "Saindo" : "Sair"}</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
          <div>
            <Link href="/" className="text-lg font-semibold tracking-wide text-brand-accent">
              TODO
            </Link>
            <p className="text-[11px] text-muted">Controle financeiro pessoal</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/perfil"
              aria-label="Abrir perfil"
              className="rounded-full focus-visible:outline-2 focus-visible:outline-brand-accent"
            >
              <Avatar src={avatarUrl} name={profile.nome} size="sm" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Sair da conta"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-2.5 text-xs font-semibold text-muted transition duration-150 hover:text-expense cursor-pointer"
            >
              <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-10">
          <div className="mx-auto w-full max-w-[1120px]">{children}</div>
        </main>
      </div>

      <nav
        aria-label="Navegação inferior"
        className={`fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden ${
          navItems.length === 6 ? "grid-cols-6" : "grid-cols-5"
        }`}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition duration-150 ${
                active ? "text-brand-accent" : "text-muted hover:text-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" />
              <span className="truncate">{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
