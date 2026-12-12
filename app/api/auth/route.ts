import { NextRequest, NextResponse } from "next/server";
import { createSupabaseRequestClient } from "@/lib/supabase/ssr-request";
import { createSupabaseServerClient } from "@/lib/supabase/ssr-server";
import {
  clearSessionCookies, copyResponseCookies, fetchSupabaseUser, getSupabaseConfig,
  getValidAccessToken, setSessionCookies, hasValidOrigin,
} from "@/lib/supabase/server";

export const runtime = "nodejs";

const MAX_AUTH_BODY_BYTES = 16_384;

async function readAuthError(response: Response) {
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  const code = String(payload.code || payload.error_code || "").toLowerCase();
  const detail = String(payload.msg || payload.message || payload.error_description || payload.error || "").toLowerCase();

  // Mensagens específicas para erros conhecidos do Supabase Auth, sem expor payloads ou dados sensíveis.
  if (code === "email_not_confirmed" || detail.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Abra a mensagem de confirmação que enviamos ou solicite um novo link.";
  }
  if (["user_already_exists", "email_exists"].includes(code) || detail.includes("already registered") || detail.includes("already exists")) {
    return "Este e-mail já possui uma conta. Acesse Entrar ou use a recuperação de senha.";
  }
  if (["invalid_email", "email_address_invalid"].includes(code) || detail.includes("invalid email")) {
    return "O endereço de e-mail informado não é válido. Confira e tente novamente.";
  }
  if (["weak_password", "password_too_short"].includes(code) || detail.includes("password should") || detail.includes("password is too")) {
    return "A senha não atende aos requisitos de segurança. Use uma senha mais forte, com pelo menos 8 caracteres.";
  }
  if (["signup_disabled", "email_provider_disabled"].includes(code) || detail.includes("signups not allowed") || detail.includes("signup is disabled")) {
    return "O cadastro por e-mail está desabilitado nas configurações de autenticação do NEXO-BETA.";
  }
  if (["captcha_failed", "captcha_required"].includes(code) || detail.includes("captcha")) {
    return "A validação antirrobô do cadastro não foi concluída. Atualize a página e tente novamente.";
  }
  if (["over_email_send_rate_limit", "over_request_rate_limit"].includes(code) || response.status === 429) {
    return "Muitas tentativas em pouco tempo. Aguarde alguns minutos antes de tentar novamente.";
  }
  if (detail.includes("redirect_to") || detail.includes("redirect url") || detail.includes("not allowed")) {
    return "O endereço de retorno do cadastro não está autorizado no Supabase. A configuração do redirecionamento precisa ser corrigida.";
  }
  if (response.status === 400 || response.status === 401 || response.status === 422) {
    return "O Supabase recusou os dados do cadastro. Confira o e-mail e a senha e tente novamente; se persistir, a causa será registrada para diagnóstico.";
  }
  return "Não foi possível concluir a solicitação de autenticação. Tente novamente mais tarde.";
}

export async function GET() {
  try {
    // O proxy renova a sessão e sincroniza cookies SSR/legados antes do Route Handler.
    const supabase = await createSupabaseServerClient();
    const [{ data: userData, error }, { data: sessionData }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.auth.getSession(),
    ]);

    if (error || !userData.user || !sessionData.session) {
      return NextResponse.json({ session: null });
    }

    return NextResponse.json({
      session: {
        user: userData.user,
        expires_at: sessionData.session.expires_at ??
          Math.floor(Date.now() / 1000) + sessionData.session.expires_in,
      },
    });
  } catch {
    return NextResponse.json({
      session: null,
      error: "Não foi possível validar a sessão. Entre novamente.",
    });
  }
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_AUTH_BODY_BYTES) {
    return NextResponse.json({ error: "A solicitação excede o tamanho permitido." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const action = String(body.action || "");
  // Cadastro público permanece fechado até a aprovação integral do checklist de lançamento.
  // A abertura exige configuração explícita no servidor; ausência da variável significa fechado.
  // Esta rejeição antecipada não executa operações nem depende de uma origem confiável.
  if (action === "signup" && process.env.NEXO_SIGNUP_ENABLED !== "true") {
    return NextResponse.json(
      { error: "O cadastro público do NEXO está temporariamente fechado. O acesso será liberado após a conclusão da validação de segurança." },
      { status: 403 }
    );
  }

  // Todas as demais ações, inclusive signup quando habilitado, exigem origem same-origin.
  if (!hasValidOrigin(request)) {
    return NextResponse.json({ error: "Origem da solicitação não autorizada." }, { status: 403 });
  }

  try {
    const { url, key } = getSupabaseConfig();
    if (action === "login" || action === "signup") {
      if (action === "signup" && (typeof body.password !== "string" || body.password.length < 8)) {
        return NextResponse.json({ error: "A senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
      }
      const fullName = typeof body.fullName === "string" ? body.fullName.trim().replace(/\s+/g, " ") : "";
      const birthDate = typeof body.birthDate === "string" ? body.birthDate.trim() : "";
      const profession = typeof body.profession === "string" ? body.profession.trim() : "";
      const monthlyIncome = body.monthlyIncome === null || body.monthlyIncome === undefined || body.monthlyIncome === ""
        ? null
        : Number(body.monthlyIncome);
      if (action === "signup") {
        if (fullName.length < 3 || fullName.length > 120 || fullName.split(" ").length < 2) {
          return NextResponse.json({ error: "Informe seu nome completo (nome e sobrenome)." }, { status: 400 });
        }
        const parsedBirthDate = new Date(`${birthDate}T00:00:00.000Z`);
        const todayInBrazil = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
        if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || Number.isNaN(parsedBirthDate.getTime()) ||
            parsedBirthDate.toISOString().slice(0, 10) !== birthDate ||
            birthDate > todayInBrazil) {
          return NextResponse.json({ error: "Informe uma data de nascimento válida." }, { status: 400 });
        }
        if (profession.length > 100) {
          return NextResponse.json({ error: "A profissão deve ter no máximo 100 caracteres." }, { status: 400 });
        }
        if (monthlyIncome !== null && (!Number.isFinite(monthlyIncome) || monthlyIncome <= 0 || monthlyIncome > 1000000)) {
          return NextResponse.json({ error: "Informe um salário mensal válido ou deixe o campo em branco." }, { status: 400 });
        }
      }
      if (typeof body.email !== "string" || !body.email.trim()) {
        return NextResponse.json({ error: "Informe um endereço de e-mail válido." }, { status: 400 });
      }
      const email = body.email.trim();
      const endpoint = action === "login"
        ? `${url}/auth/v1/token?grant_type=password`
        : `${url}/auth/v1/signup?redirect_to=${encodeURIComponent(new URL("/auth/confirm", request.url).origin)}`;
      const payload = action === "login"
        ? { email, password: body.password }
        : {
            email,
            password: body.password,
            data: {
              display_name: fullName,
              full_name: fullName,
              birth_date: birthDate,
              profession: profession || null,
              monthly_income_cents: monthlyIncome === null ? null : Math.round(monthlyIncome * 100),
            },
          };
      const authResponse = await fetch(endpoint, {
        method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify(payload), cache: "no-store",
      });
      if (!authResponse.ok) {
        const errorPayload = await authResponse.clone().json().catch(() => ({})) as Record<string, unknown>;
        console.warn("NEXO_AUTH_UPSTREAM_REJECTED", {
          action,
          status: authResponse.status,
          code: String(errorPayload.code || errorPayload.error_code || "unknown").slice(0, 80),
        });
        return NextResponse.json({ error: await readAuthError(authResponse) }, { status: authResponse.status });
      }
      const data = await authResponse.json();
      const user = data.user || (data.id ? data : data.access_token ? await fetchSupabaseUser(data.access_token) : null);
      const hasSession = Boolean(data.access_token && data.refresh_token && user);
      let profileSaved = action !== "signup";
      if (action === "signup" && hasSession) {
        const profileResponse = await fetch(`${url}/rest/v1/nexo_profiles`, {
          method: "POST",
          headers: {
            apikey: key,
            Authorization: `Bearer ${data.access_token}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify({
            user_id: user.id,
            display_name: fullName,
            full_name: fullName,
            birth_date: birthDate,
            profession: profession || null,
            monthly_income_cents: monthlyIncome === null ? null : Math.round(monthlyIncome * 100),
            timezone: "America/Sao_Paulo",
          }),
          cache: "no-store",
        });
        profileSaved = profileResponse.ok;
      }
      const response = NextResponse.json({
        session: hasSession ? { user, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) } : null,
        confirmationRequired: !hasSession,
        profileSaved,
      });
      if (data.access_token && data.refresh_token) setSessionCookies(response, data);
      return response;
    }

    if (action === "resend-confirmation") {
      if (typeof body.email !== "string" || !body.email.trim()) {
        return NextResponse.json({ error: "Informe um endereço de e-mail válido." }, { status: 400 });
      }
      const authResponse = await fetch(`${url}/auth/v1/resend`, {
        method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ type: "signup", email: body.email.trim(), options: { emailRedirectTo: new URL("/auth/confirm", request.url).origin } }), cache: "no-store",
      });
      if (!authResponse.ok) return NextResponse.json({ error: await readAuthError(authResponse) }, { status: authResponse.status });
      return NextResponse.json({ ok: true });
    }

    if (action === "recovery") {
      if (typeof body.email !== "string" || !body.email.trim()) {
        return NextResponse.json({ error: "Informe um endereço de e-mail válido." }, { status: 400 });
      }
      const redirect = new URL("/redefinir-senha", request.url).toString();
      const authResponse = await fetch(`${url}/auth/v1/recover?redirect_to=${encodeURIComponent(redirect)}`, {
        method: "POST", headers: { apikey: key, "Content-Type": "application/json" },
        body: JSON.stringify({ email: body.email.trim() }), cache: "no-store",
      });
      if (!authResponse.ok) return NextResponse.json({ error: await readAuthError(authResponse) }, { status: authResponse.status });
      return NextResponse.json({ ok: true });
    }

    if (action === "recovery-session") {
      const access = String(body.access_token || "");
      const refresh = String(body.refresh_token || "");
      const expiresIn = Number(body.expires_in ?? 3600);
      if (!access || !refresh || !Number.isFinite(expiresIn) || expiresIn < 60 || expiresIn > 86400) {
        return NextResponse.json({ error: "Link de recuperação inválido ou expirado." }, { status: 400 });
      }
      const user = await fetchSupabaseUser(access);
      if (!user) return NextResponse.json({ error: "Não foi possível validar o link de recuperação. Solicite outro e-mail." }, { status: 401 });
      const response = NextResponse.json({ session: { user, expires_at: Math.floor(Date.now() / 1000) + expiresIn } });
      setSessionCookies(response, { access_token: access, refresh_token: refresh, expires_in: expiresIn });
      return response;
    }

    if (action === "change-password") {
      if (typeof body.password !== "string" || body.password.length < 8) {
        return NextResponse.json({ error: "A senha precisa ter pelo menos 8 caracteres." }, { status: 400 });
      }
      const response = NextResponse.json({ ok: false });
      const access = await getValidAccessToken(request, response);
      if (!access) return copyResponseCookies(response, NextResponse.json({ error: "Sua sessão expirou. Entre novamente." }, { status: 401, headers: response.headers }));
      const update = await fetch(`${url}/auth/v1/user`, {
        method: "PUT", headers: { apikey: key, Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
        body: JSON.stringify({ password: body.password }), cache: "no-store",
      });
      if (!update.ok) return copyResponseCookies(response, NextResponse.json({ error: await readAuthError(update) }, { status: update.status, headers: response.headers }));
      return copyResponseCookies(response, NextResponse.json({ ok: true }, { headers: response.headers }));
    }

    if (action === "logout") {
      const response = NextResponse.json({ ok: true });
      const access = request.cookies.get("nexo_access_token")?.value;
      if (access) {
        await fetch(`${url}/auth/v1/logout`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${access}` }, cache: "no-store" }).catch(() => undefined);
      }
      // Revoga a sessão local do SDK SSR e remove os cookies legados.
      const supabase = createSupabaseRequestClient(request, response);
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      clearSessionCookies(response);
      return response;
    }
    return NextResponse.json({ error: "Ação de autenticação desconhecida." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Não foi possível concluir a operação de autenticação. Tente novamente." }, { status: 500 });
  }
}
