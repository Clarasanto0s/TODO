"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (password.length < 6) {
      setError("A nova senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirm) {
      setError("As duas senhas precisam ser iguais.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError("Não foi possível atualizar a senha. Solicite um novo link na tela de acesso.");
        return;
      }
      setNotice("Senha atualizada. Redirecionando para o painel.");
      router.replace("/");
      router.refresh();
    } catch {
      setError("Não foi possível conectar ao serviço de autenticação.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-6">
          <p className="text-xl font-semibold tracking-wide text-brand-accent">TODO</p>
          <p className="mt-0.5 text-xs text-muted">Controle financeiro pessoal</p>
        </div>
        <Card>
          <h1 className="text-lg font-semibold text-foreground">Definir nova senha</h1>
          <p className="mt-1 text-sm text-muted">
            Escolha uma nova senha para acessar sua conta.
          </p>
          <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
            <Input
              label="Nova senha"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hint="Mínimo de 6 caracteres."
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              }
            />
            <Input
              label="Confirmar nova senha"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {error && (
              <p role="alert" className="text-xs font-medium text-expense">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-xs font-medium text-income">
                {notice}
              </p>
            )}
            <Button type="submit" loading={loading} className="w-full">
              Salvar
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
