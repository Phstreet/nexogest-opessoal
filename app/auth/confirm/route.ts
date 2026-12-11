import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createSupabaseRequestClient } from "@/lib/supabase/ssr-request";
import { setSessionCookies } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Confirma o e-mail usando o token_hash recebido no template do Supabase.
 * O token nunca é persistido nem devolvido ao navegador; a sessão é gravada
 * em cookies HttpOnly pelo cliente SSR e nos cookies legados do NEXO.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash")?.trim() ?? "";
  const requestedType = searchParams.get("type");
  const type: EmailOtpType = requestedType === "email" ? "email" : "signup";

  const destination = new URL("/entrar", request.url);
  if (!tokenHash || !["email", "signup"].includes(requestedType ?? "")) {
    destination.searchParams.set("confirmacao", "invalida");
    return NextResponse.redirect(destination);
  }

  const response = NextResponse.redirect(
    new URL("/entrar?confirmacao=sucesso", request.url),
  );
  try {
    const supabase = createSupabaseRequestClient(request, response);
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (error) {
      const failed = NextResponse.redirect(
        new URL("/entrar?confirmacao=expirada", request.url),
      );
      return failed;
    }

    if (data.session) setSessionCookies(response, data.session);
    return response;
  } catch {
    return NextResponse.redirect(
      new URL("/entrar?confirmacao=erro", request.url),
    );
  }
}
