"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Button from "./ui/Button";
import Dialog from "./ui/Dialog";
import Input from "./ui/Input";
import SimpleMarkdown from "./SimpleMarkdown";

type LoginViewProps = {
  termsMarkdown: string;
  aboutMarkdown: string;
  initialError?: string;
  envConfigured: boolean;
};

type AuthTab = "login" | "signup";
type ModalKind = "terms" | "about" | null;

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos. Confira os dados e tente novamente.";
  }
  if (lower.includes("email not confirmed")) {
    return "Confirme seu e-mail pelo link enviado antes de entrar.";
  }
  if (lower.includes("user already registered")) {
    return "Este e-mail já está cadastrado. Use a aba Entrar.";
  }
  if (lower.includes("password")) {
    return "A senha deve ter pelo menos 6 caracteres.";
  }
  return "Não foi possível concluir a solicitação. Tente novamente em instantes.";
}

export default function LoginView({
  termsMarkdown,
  aboutMarkdown,
  initialError,
  envConfigured,
}: LoginViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AuthTab>("login");
  const [resetMode, setResetMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [modal, setModal] = useState<ModalKind>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [termsError, setTermsError] = useState("");
  const [formError, setFormError] = useState(initialError ?? "");
  const [formNotice, setFormNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function clearErrors() {
    setNameError("");
    setEmailError("");
    setPasswordError("");
    setTermsError("");
    setFormError("");
    setFormNotice("");
  }

  function switchTab(nextTab: AuthTab) {
    setTab(nextTab);
    setResetMode(false);
    setShowPassword(false);
    clearErrors();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearErrors();

    if (!envConfigured) {
      setFormError(
        "Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY não estão configuradas."
      );
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (tab === "signup" && !resetMode && !cleanName) {
      setNameError("Informe seu nome.");
      nameRef.current?.focus();
      return;
    }

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailError("Informe um endereço de e-mail válido.");
      emailRef.current?.focus();
      return;
    }

    if (!resetMode && password.length < 6) {
      setPasswordError("A senha deve ter pelo menos 6 caracteres.");
      passwordRef.current?.focus();
      return;
    }

    if (tab === "signup" && !resetMode && !acceptedTerms) {
      setTermsError("Marque a caixa de aceite dos Termos de Uso para criar a conta.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (resetMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=/redefinir-senha`,
        });
        if (error) {
          setFormError(mapAuthError(error.message));
          return;
        }
        setFormNotice(
          "Se existir uma conta com este e-mail, você receberá um link para redefinir a senha."
        );
        return;
      }

      if (tab === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setFormError(mapAuthError(error.message));
          return;
        }
        router.replace("/");
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { nome: cleanName },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });

      if (error) {
        setFormError(mapAuthError(error.message));
        return;
      }

      if (data.session) {
        router.replace("/");
        router.refresh();
      } else {
        setFormNotice(
          "Conta criada. Verifique sua caixa de entrada para confirmar o e-mail antes de entrar."
        );
      }
    } catch {
      setFormError("Não foi possível conectar ao serviço de autenticação.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
      <aside className="hidden lg:flex lg:flex-col lg:justify-between bg-brand px-12 py-12 text-white">
        <div>
          <p className="text-2xl font-semibold tracking-wide">TODO</p>
          <p className="mt-2 text-sm text-white/80">Controle financeiro pessoal</p>
        </div>
        <div className="max-w-sm">
          <p className="text-lg font-medium leading-relaxed">
            Registro de receitas e despesas, orçamentos mensais, metas de reserva e acompanhamento de mercado em um único lugar.
          </p>
        </div>
        <p className="text-xs text-white/70">Projeto de estudo em Desenvolvimento de Sistemas</p>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-between px-4 py-8 sm:px-6 lg:py-12">
        <div className="w-full max-w-[400px] lg:hidden">
          <p className="text-xl font-semibold tracking-wide text-brand-accent">TODO</p>
          <p className="mt-0.5 text-xs text-muted">Controle financeiro pessoal</p>
        </div>

        <div className="my-auto w-full max-w-[400px] py-8">
          <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
            {!resetMode && (
              <div
                role="tablist"
                aria-label="Modo de acesso"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-line bg-background p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "login"}
                  onClick={() => switchTab("login")}
                  className={`h-9 rounded-lg text-sm font-semibold transition duration-150 cursor-pointer ${
                    tab === "login"
                      ? "bg-surface text-foreground shadow-card"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "signup"}
                  onClick={() => switchTab("signup")}
                  className={`h-9 rounded-lg text-sm font-semibold transition duration-150 cursor-pointer ${
                    tab === "signup"
                      ? "bg-surface text-foreground shadow-card"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  Criar conta
                </button>
              </div>
            )}

            <h1 className="text-lg font-semibold text-foreground">
              {resetMode
                ? "Recuperar senha"
                : tab === "login"
                  ? "Acesse sua conta"
                  : "Crie sua conta"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {resetMode
                ? "Informe seu e-mail para receber o link de redefinição."
                : tab === "login"
                  ? "Informe seus dados para continuar."
                  : "Preencha os campos abaixo para começar."}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
              {tab === "signup" && !resetMode && (
                <Input
                  ref={nameRef}
                  label="Nome"
                  name="nome"
                  type="text"
                  autoComplete="name"
                  placeholder="Seu nome"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  error={nameError}
                />
              )}

              <Input
                ref={emailRef}
                label="E-mail"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nome@exemplo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
                error={emailError}
              />

              {!resetMode && (
                <Input
                  ref={passwordRef}
                  label="Senha"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={tab === "login" ? "current-password" : "new-password"}
                  placeholder="Sua senha"
                  hint={tab === "signup" ? "Mínimo de 6 caracteres." : undefined}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError("");
                  }}
                  error={passwordError}
                  endAdornment={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  }
                />
              )}

              {tab === "login" && !resetMode && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      clearErrors();
                    }}
                    className="text-xs font-medium text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                </div>
              )}

              {tab === "signup" && !resetMode && (
                <div className="flex flex-col gap-1.5">
                  <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => {
                        setAcceptedTerms(e.target.checked);
                        if (termsError) setTermsError("");
                      }}
                      className="mt-0.5 h-4 w-4 rounded border-line accent-brand"
                    />
                    <span>
                      Li e aceito os{" "}
                      <button
                        type="button"
                        onClick={() => setModal("terms")}
                        className="font-semibold text-brand-accent underline cursor-pointer"
                      >
                        Termos de Uso
                      </button>
                    </span>
                  </label>
                  {termsError && (
                    <p role="alert" className="text-xs font-medium text-expense">
                      {termsError}
                    </p>
                  )}
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-expense/30 bg-expense/10 px-3.5 py-2.5 text-xs font-medium text-expense"
                >
                  {formError}
                </p>
              )}

              {formNotice && (
                <p
                  role="status"
                  className="rounded-xl border border-income/30 bg-income/10 px-3.5 py-2.5 text-xs font-medium text-income"
                >
                  {formNotice}
                </p>
              )}

              <Button type="submit" loading={loading} className="mt-1 w-full">
                {resetMode
                  ? "Enviar link"
                  : tab === "login"
                    ? "Entrar"
                    : "Criar conta"}
              </Button>

              {resetMode && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setResetMode(false);
                    clearErrors();
                  }}
                  className="w-full"
                >
                  Voltar ao acesso
                </Button>
              )}
            </form>
          </div>
        </div>

        <footer className="flex items-center gap-4 text-xs text-muted">
          <button
            type="button"
            onClick={() => setModal("terms")}
            className="hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
          >
            Termos de uso
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setModal("about")}
            className="hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-brand-accent cursor-pointer"
          >
            Sobre a criadora
          </button>
        </footer>
      </main>

      <Dialog
        open={modal === "terms"}
        onClose={() => setModal(null)}
        title="Termos de uso"
      >
        <SimpleMarkdown content={termsMarkdown} />
      </Dialog>

      <Dialog
        open={modal === "about"}
        onClose={() => setModal(null)}
        title="Sobre a criadora"
      >
        <SimpleMarkdown content={aboutMarkdown} />
      </Dialog>
    </div>
  );
}
