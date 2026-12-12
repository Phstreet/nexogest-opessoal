"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useNexoAuth } from "@/contexts/NexoAuthProvider";

export default function DeleteAccountPage() {
  const router = useRouter();
  const { session, loading, signOut } = useNexoAuth();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session?.user.email || email.trim().toLowerCase() !== session.user.email.toLowerCase()) {
      setError("Digite exatamente o e-mail da conta conectada para confirmar.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ confirmationEmail: email.trim() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Não foi possível excluir a conta.");
      for (let index = localStorage.length - 1; index >= 0; index -= 1) {\n        const key = localStorage.key(index);\n        if (key && (key.startsWith("nexo_") || key.startsWith("nexo-"))) localStorage.removeItem(key);\n      }\n      await signOut().catch(() => undefined);\n      router.replace("/entrar?conta=excluida");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível concluir a solicitação.");
      setBusy(false);
    }
  }

  return (
    <main className="delete-page">
      <section className="delete-card">
        <Link href="/privacidade">Política de Privacidade</Link>
        <p className="eyebrow">NEXO / CONTROLE DE DADOS</p>
        <h1>Excluir conta e dados</h1>
        <p>Você pode solicitar a exclusão da sua conta NEXO e dos dados pessoais associados. A ação é permanente e não pode ser desfeita.</p>

        {loading ? <p>Verificando sua sessão...</p> : !session ? (
          <div className="login-required">
            <strong>Entre na conta que deseja excluir</strong>
            <p>Por segurança, é necessário autenticar a conta antes de confirmar a exclusão.</p>
            <Link className="action" href="/entrar?next=%2Fexcluir-conta">Entrar para continuar</Link>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="account-email"><span>Conta autenticada</span><strong>{session.user.email}</strong></div>
            <label htmlFor="confirmation-email">Digite o e-mail da conta para confirmar</label>
            <input id="confirmation-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <p className="warning">Serão removidos o perfil, lançamentos, contas, reservas, tarefas, hábitos, metas, preferências e backups vinculados à conta no NEXO.</p>
            {error && <p className="error" role="alert">{error}</p>}
            <button type="submit" disabled={busy || email.trim().toLowerCase() !== session.user.email?.toLowerCase()}>
              {busy ? "Excluindo conta..." : "Excluir permanentemente"}
            </button>
          </form>
        )}
        <Link href="/privacidade" className="secondary">Consultar política de privacidade</Link>
      </section>
      <style jsx>{`
        .delete-page{min-height:100vh;display:grid;place-items:center;padding:24px;background:#0c0c0e;color:#eee;font:14px/1.6 Arial,sans-serif}
        .delete-card{width:100%;max-width:520px;padding:28px;border:1px solid #37373d;border-radius:12px;background:#17171a}
        a{color:#d7dbe3}.eyebrow{margin:26px 0 6px;color:#9297a1;font-size:10px;letter-spacing:2px}
        h1{margin:0 0 12px;font-size:27px}.delete-card>p{color:#b2b4bb}
        .account-email{display:flex;flex-direction:column;gap:4px;padding:13px;margin:18px 0;border:1px solid #393940;border-radius:7px;background:#202024}
        .account-email span,label{color:#a5a7af;font-size:11px}.account-email strong{overflow-wrap:anywhere}
        form{display:flex;flex-direction:column;gap:10px;margin-top:20px}
        input{min-height:42px;padding:10px;border:1px solid #484850;border-radius:6px;background:#101012;color:#fff}
        .warning{color:#d4b99a;font-size:11px;line-height:1.6}
        button,.action{display:inline-flex;justify-content:center;align-items:center;min-height:42px;padding:0 14px;border:1px solid #d0d3da;border-radius:6px;background:#dfe2e8;color:#101114;font-weight:700;text-decoration:none;cursor:pointer}
        button:disabled{opacity:.45;cursor:not-allowed}.secondary{display:inline-block;margin-top:20px;font-size:12px}
        .error{color:#ffb4b4;font-size:12px}.login-required{padding:18px 0}.login-required p{color:#a5a7af}
      `}</style>
    </main>
  );
}
