import { readFile } from "node:fs/promises";
import path from "node:path";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getOptionalUserId } from "@/lib/auth";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import LoginView from "../components/LoginView";

async function RedirectIfAuthenticated() {
  const userId = await getOptionalUserId();
  if (userId) {
    redirect("/");
  }
  return null;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const contentDir = path.join(process.cwd(), "content");
  const [termsMarkdown, aboutMarkdown] = await Promise.all([
    readFile(path.join(contentDir, "termos-de-uso.md"), "utf8"),
    readFile(path.join(contentDir, "sobre-a-criadora.md"), "utf8"),
  ]);

  const envConfigured = hasSupabasePublicEnv();

  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <Suspense fallback={null}>
        <LoginViewWithParams
          termsMarkdown={termsMarkdown}
          aboutMarkdown={aboutMarkdown}
          envConfigured={envConfigured}
          searchParams={searchParams}
        />
      </Suspense>
    </>
  );
}

async function LoginViewWithParams({
  termsMarkdown,
  aboutMarkdown,
  envConfigured,
  searchParams,
}: {
  termsMarkdown: string;
  aboutMarkdown: string;
  envConfigured: boolean;
  searchParams: Promise<{ erro?: string }>;
}) {
  const params = await searchParams;
  const initialError =
    params.erro === "link-invalido"
      ? "O link de confirmação expirou ou é inválido. Solicite um novo acesso."
      : undefined;

  return (
    <LoginView
      termsMarkdown={termsMarkdown}
      aboutMarkdown={aboutMarkdown}
      initialError={initialError}
      envConfigured={envConfigured}
    />
  );
}
