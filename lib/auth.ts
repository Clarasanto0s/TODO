import { redirect } from "next/navigation";
import type { Perfil } from "@/app/types";
import { hasSupabasePublicEnv } from "./supabase/env";
import { createClient } from "./supabase/server";

export type UserContext = {
  user: {
    id: string;
    email: string;
  };
  profile: Perfil;
  avatarUrl: string | null;
};

export async function getOptionalUserId(): Promise<string | null> {
  if (!hasSupabasePublicEnv()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function requireUserContext(): Promise<UserContext> {
  if (!hasSupabasePublicEnv()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("id, nome, avatar_path, role, created_at")
    .eq("id", user.id)
    .maybeSingle();

  const fallbackName =
    typeof user.user_metadata?.nome === "string" && user.user_metadata.nome.trim()
      ? user.user_metadata.nome.trim()
      : "Usuário";

  const profile: Perfil = profileData ?? {
    id: user.id,
    nome: fallbackName,
    avatar_path: null,
    role: "user",
  };

  let avatarUrl: string | null = null;
  if (profile.avatar_path) {
    const { data: signed } = await supabase.storage
      .from("avatars")
      .createSignedUrl(profile.avatar_path, 3600);
    avatarUrl = signed?.signedUrl ?? null;
  }

  return {
    user: {
      id: user.id,
      email: user.email ?? "",
    },
    profile,
    avatarUrl,
  };
}
