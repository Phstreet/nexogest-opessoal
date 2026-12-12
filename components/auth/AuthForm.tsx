"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useNexoAuth } from "@/contexts/NexoAuthProvider";

type Mode = "login" | "signup" | "recovery" | "reset";

export default function AuthForm({
  mode,
  signupEnabled = false,
}: {
  mode: Mode;
  signupEnabled?: boolean;
}) {
  const { signIn, signUp, sendPasswordReset, changePassword, session, loading } = useNexoAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [profession, setProfession] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [confirmationPending, setConfirmationPending] = useState(false);
  const [resending, setResending] = useState(false);

  function getPostLoginDestination() {
    const requested = new URLSearchParams(window.location.search).get("next");
    if (!requested) return "/";
    try {
      const destination = new URL(requested, window.location.origin);
      return destination.origin === window.location.origin
        ? destination.pathname + destination.search + destination.hash
        : "/";
    } catch {
      return "/";
    }
  }

  useEffect(() => {
    if (mode === "login" && session) {
      window.location.replace(getPostLoginDestination());
    }
  }, [mode, session]);

  useEffect(() => {
    if (mode !== "login") return;
    const params = new URLSearchParams(window.location.search);\n    const confirmation = params.get("confirmacao");\n    if (params.get("conta") === "excluida") {\n      setMessage("Sua conta NEXO e os dados associados foram excluídos.");\n      return;\n    }
    if (confirmation === "sucesso") {
      setMessage("E-mail confirmado com sucesso. Sua conta está pronta para entrar.");
    } else if (confirmation === "expirada" || confirmation === "invalida") {
      setError("Este link de confirmação é inválido ou expirou. Solicite um novo e-mail de confirmação.");
    } else if (confirmation === "erro") {
      setError("Não foi possível confirmar seu e-mail agora. Tente novamente ou solicite outro link.");
    }
  }, [mode]);

  const titles = {
    login: ["Acesse sua conta", "Entre para acessar seus dados e sincronizar seus dispositivos."],
    signup: ["Crie sua conta", "Preencha seus dados para começar a organizar sua vida financeira e pessoal."],
    recovery: ["Recuperar acesso", "Enviaremos um link para redefinir sua senha."],
    reset: ["Nova senha", "Defina uma nova senha para sua conta NEXO."],
  } as const;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      if (mode === "login") {
        await signIn(email.trim(), password);
        window.location.assign(getPostLoginDestination());
      } else if (mode === "signup") {
        if (!signupEnabled) throw new Error("O cadastro público está temporariamente fechado.");
        if (password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");
        const result = await signUp(email.trim(), password, {
          fullName: fullName.trim(),
          birthDate,
          profession: profession.trim(),
          monthlyIncome: monthlyIncome.trim() || null,
        });
        if (result.confirmationRequired) {
          setConfirmationPending(true);
          setMessage(`Conta criada! A confirmação por e-mail ainda está ativa neste ambiente. Será necessário confirmar ${email.trim()} para entrar.`);
        } else if (!result.profileSaved) {
          setMessage("Conta criada e acesso liberado, mas não foi possível salvar todos os dados do perfil. Use o link abaixo para entrar e atualizar suas informações.");
        } else router.replace("/");
      } else if (mode === "recovery") {
        await sendPasswordReset(email.trim());
        setMessage("Se o endereço estiver cadastrado, você receberá um e-mail com as instruções para redefinir a senha.");
      } else {
        if (!session) throw new Error("Abra o link enviado ao seu e-mail para definir a nova senha.");
        if (password.length < 8) throw new Error("A senha precisa ter pelo menos 8 caracteres.");
        if (password !== confirmation) throw new Error("As senhas não coincidem.");
        await changePassword(password);
        setMessage("Senha atualizada. Você já pode continuar usando o NEXO.");
        router.replace("/");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível concluir. Tente novamente.");
    } finally { setBusy(false); }
  }

  async function resendConfirmation() {
    setResending(true);
    setError("");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resend-confirmation", email: email.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível reenviar o e-mail.");
      setMessage("Se o cadastro estiver pendente, um novo link de confirmação será enviado. Confira sua caixa de entrada e o spam.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível reenviar. Tente novamente.");
    } finally {
      setResending(false);
    }
  }

  if (mode === "signup" && !signupEnabled) {
    return (
      <main className="nexo-auth-page">
        <section className="nexo-auth-card" aria-labelledby="signup-closed-title">
          <Link href="/" className="nexo-auth-brand"><span>N</span><strong>NEXO</strong></Link>
          <div className="nexo-auth-kicker">GESTÃO PESSOAL</div>
          <h1 id="signup-closed-title">Cadastro temporariamente fechado</h1>
          <p className="nexo-auth-description">
            Estamos concluindo as validações de segurança, privacidade e proteção dos dados.
            O cadastro será liberado quando os requisitos de lançamento estiverem atendidos.
          </p>
          <div className="nexo-auth-links">
            <Link href="/entrar">Já possui uma conta? Entrar</Link>
          </div>
          <Link href="/" className="nexo-auth-back">← Voltar ao NEXO</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="nexo-auth-page">
      <section className="nexo-auth-card">
        <Link href="/" className="nexo-auth-brand"><span>N</span><strong>NEXO</strong></Link>
        <div className="nexo-auth-kicker">GESTÃO PESSOAL</div>
        <h1>{titles[mode][0]}</h1>
        <p className="nexo-auth-description">{titles[mode][1]}</p>
        {error && <div className="nexo-auth-feedback error" role="alert">{error}</div>}
        {message && <div className="nexo-auth-feedback success" role="status">{message}</div>}
        <form onSubmit={submit}>
          {mode === "signup" && <>
            <label>Nome completo<input value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={3} maxLength={120} autoComplete="name" placeholder="Seu nome e sobrenome" /></label>
            <label>Data de nascimento<input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} required autoComplete="bday" /></label>
            <label>Profissão <span>(opcional)</span><input value={profession} onChange={(event) => setProfession(event.target.value)} maxLength={100} autoComplete="organization-title" placeholder="Ex.: Analista administrativo" /></label>
            <label>Salário mensal <span>(opcional)</span><input type="number" value={monthlyIncome} onChange={(event) => setMonthlyIncome(event.target.value)} min="0.01" max="1000000" step="0.01" inputMode="decimal" placeholder="R$ 0,00" /></label>
          </>}
          {mode !== "reset" && <label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></label>}
          {(mode === "login" || mode === "signup" || mode === "reset") && <label>{mode === "reset" ? "Nova senha" : "Senha"}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
          {mode === "reset" && <label>Confirmar nova senha<input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required minLength={8} autoComplete="new-password" /></label>}
          <button type="submit" disabled={busy || (mode === "reset" && loading)}>{busy ? "Aguarde..." : mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : mode === "recovery" ? "Enviar link de recuperação" : "Salvar nova senha"}</button>
        </form>
        {mode === "signup" && confirmationPending && (
          <div className="nexo-auth-links" aria-live="polite">
            <button type="button" onClick={resendConfirmation} disabled={resending || !email.trim()}>
              {resending ? "Reenviando..." : "Reenviar e-mail de confirmação"}
            </button>
          </div>
        )}
        <div className="nexo-auth-links">
          {mode === "login" && <><Link href="/recuperar-senha">Esqueci minha senha</Link><span>{signupEnabled ? <>Não tem uma conta? <Link href="/cadastro">Criar conta</Link></> : "Cadastro público temporariamente fechado."}</span></>}
          {mode === "signup" && <span>Já possui uma conta? <Link href="/entrar">Entrar</Link></span>}
          {mode === "recovery" && <span>Lembrou a senha? <Link href="/entrar">Voltar ao login</Link></span>}
          {mode === "reset" && <Link href="/entrar">Voltar ao login</Link>}
        </div>
        <Link href="/" className="nexo-auth-back">← Voltar ao NEXO</Link>
      </section>
    </main>
  );
}
