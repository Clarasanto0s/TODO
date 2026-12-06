import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const adminClient = createAdminClient();

    // Remove arquivos de avatar do usuário no bucket privado antes de excluir a conta.
    const { data: files } = await adminClient.storage
      .from("avatars")
      .list(user.id);

    if (files && files.length > 0) {
      const paths = files.map((file) => `${user.id}/${file.name}`);
      await adminClient.storage.from("avatars").remove(paths);
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);
    if (deleteError) {
      return NextResponse.json(
        { error: "Não foi possível excluir a conta no momento." },
        { status: 500 }
      );
    }

    await supabase.auth.signOut();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Verifique a configuração de SUPABASE_SERVICE_ROLE_KEY no servidor." },
      { status: 500 }
    );
  }
}
