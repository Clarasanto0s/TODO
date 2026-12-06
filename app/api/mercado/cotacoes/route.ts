import { NextResponse, connection } from "next/server";
import { getBrapiQuotes } from "@/lib/market";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  await connection();

  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      { error: "Variáveis do Supabase não configuradas." },
      { status: 500 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tickersParam = searchParams.get("tickers") ?? "";
  const tickers = tickersParam.split(",").filter(Boolean);

  const result = await getBrapiQuotes(tickers);
  return NextResponse.json(result);
}
