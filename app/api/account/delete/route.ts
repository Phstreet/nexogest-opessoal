import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import {
  clearSessionCookies,
  copyResponseCookies,
  getSupabaseConfig,
  getValidAccessToken,
  hasValidOrigin,
} from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 4096;

export async function POST(request: NextRequest) {
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ error: "Origem da solicitação não autorizada." }, { status: 403 });
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Solicitação inválida." }, { status: 413 });
  }

  let confirmationEmail = "";
  try {
    const body: unknown = JSON.parse(rawBody);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 });
    }
    const value = (body as Record<string, unknown>).confirmationEmail;
    if (typeof value !== "string" || !value.trim()) {
      return NextResponse.json({ error: "Confirme o e-mail da conta." }, { status: 400 });
    }
    confirmationEmail = value.trim().toLowerCase();
  } catch {
    return NextResponse.json({ error: "Solicitação inválida." }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user?.email) {
      return NextResponse.json({ error: "Entre na conta que deseja excluir." }, { status: 401 });
    }
    if (authData.user.email.toLowerCase() !== confirmationEmail) {
      return NextResponse.json({ error: "O e-mail informado não corresponde à conta autenticada." }, { status: 400 });
    }

    // Remover também arquivos de avatar pelo Storage API, antes de apagar a identidade.\n    const avatarStorage = supabase.storage.from("nexo-avatars");\n    const { data: avatarObjects, error: avatarListError } = await avatarStorage.list(authData.user.id, { limit: 1000 });\n    if (avatarListError) {\n      return NextResponse.json({ error: "Não foi possível preparar a exclusão dos arquivos da conta. Tente novamente." }, { status: 500 });\n    }\n    const avatarPaths = (avatarObjects || [])\n      .filter((object) => Boolean(object.id || object.metadata))\n      .map((object) => `${authData.user.id}/${object.name}`);\n    if (avatarPaths.length) {\n      const { error: avatarDeleteError } = await avatarStorage.remove(avatarPaths);\n      if (avatarDeleteError) {\n        return NextResponse.json({ error: "Não foi possível remover os arquivos vinculados à conta. Tente novamente." }, { status: 500 });\n      }\n    }\n\n    const cookieResponse = NextResponse.next();
    const accessToken = await getValidAccessToken(request, cookieResponse);
    if (!accessToken) {
      return copyResponseCookies(
        cookieResponse,
        NextResponse.json({ error: "Sua sessão expirou. Entre novamente para confirmar a exclusão." }, { status: 401 }),
      );
    }

    const { url, key } = getSupabaseConfig();
    const deletion = await fetch(`${url}/rest/v1/rpc/delete_my_nexo_account`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
    });

    if (!deletion.ok) {
      return copyResponseCookies(
        cookieResponse,
        NextResponse.json({ error: "Não foi possível excluir a conta e os dados associados. Tente novamente ou contate o suporte." }, { status: 500 }),
      );
    }

    const response = copyResponseCookies(cookieResponse, NextResponse.json({ ok: true }));
    clearSessionCookies(response);
    return response;
  } catch {
    return NextResponse.json({ error: "Não foi possível concluir a exclusão da conta." }, { status: 500 });
  }
}
