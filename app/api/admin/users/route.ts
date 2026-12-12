import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });
    }

    if ((authData.user.email || "").toLowerCase() !== "paulo.adm332@gmail.com") {
      return NextResponse.json({ error: "Acesso administrativo não autorizado." }, { status: 403 });
    }

    const { data, error } = await supabase.rpc("admin_list_nexo_users");
    if (error) {
      return NextResponse.json({ error: "Não foi possível consultar os cadastros." }, { status: 500 });
    }

    return NextResponse.json({ users: data || [] }, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json({ error: "Não foi possível carregar a área administrativa." }, { status: 500 });
  }
}
