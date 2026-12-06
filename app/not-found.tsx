import Link from "next/link";
import Card from "./components/ui/Card";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <Card className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-accent">
            Erro 404
          </p>
          <h1 className="mt-2 text-xl font-semibold text-foreground">
            Página não encontrada
          </h1>
          <p className="mt-2 text-sm text-muted">
            O endereço informado não existe ou foi movido.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white transition duration-150 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            Voltar ao início
          </Link>
        </Card>
      </div>
    </main>
  );
}
