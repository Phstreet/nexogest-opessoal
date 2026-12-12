"use client";

import Link from "next/link";
import AppLayout from "@/components/layout/AppLayout";
import { useNexoAuth } from "@/contexts/NexoAuthProvider";

export default function ContaPage() {
  const { session, loading, signOut } = useNexoAuth();
  return (
    <AppLayout>
      <div className="content nexo-settings">
        <header className="page-heading">
          <div>
            <div className="eyebrow">SISTEMA / CONTA</div>
            <h1>Minha conta</h1>
            <p>Gerencie seu acesso, a sincronização e os dados da sua conta.</p>
          </div>
        </header>
        <section className="settings-panel">
          {loading ? <p>Verificando sessão...</p> : session ? (
            <>
              <h2>Conta conectada</h2>
              <p>Você está conectado ao NEXO com o endereço abaixo.</p>
              <div className="backup-note">
                <strong>E-mail</strong>
                <span>{session.user.email || "E-mail não informado"}</span>
              </div>
              <div className="backup-actions">
                <button type="button" className="secondary-button" onClick={() => void signOut()}>Sair desta conta</button>
                <Link className="secondary-button" href="/configuracoes?tab=dados">Gerenciar backups</Link>
              </div>
              <div className="account-danger-zone">
                <h3>Excluir conta e dados</h3>
                <p>A exclusão é permanente e remove o perfil e os dados vinculados à sua conta NEXO.</p>
                <Link className="delete-account-link" href="/excluir-conta">Acessar exclusão de conta</Link>
              </div>
              <p className="settings-note">Ao sair, os dados já salvos neste navegador permanecem no dispositivo. A sincronização em nuvem será interrompida até você entrar novamente.</p>
            </>
          ) : (
            <>
              <h2>Entre para sincronizar</h2>
              <p>Você está usando o NEXO no modo local. Entre ou crie uma conta para disponibilizar seus dados em outros dispositivos.</p>
              <div className="backup-actions">
                <Link className="primary-button" href="/entrar">Entrar</Link>
                <Link className="secondary-button" href="/cadastro">Criar conta</Link>
              </div>
            </>
          )}
        </section>
        <nav className="account-legal-links">
          <Link href="/privacidade">Política de Privacidade</Link>
          <Link href="/termos">Termos de Uso</Link>
          <Link href="/excluir-conta">Excluir conta</Link>
        </nav>
      </div>
      <style jsx>{`
        .nexo-settings { max-width: 1200px; margin: 0 auto; padding-bottom: 40px; }
        .settings-panel { padding:25px; border:1px solid #34353b; border-radius:12px; background:linear-gradient(145deg,#1b1b1f,#141416); color:#eee; }
        .settings-panel h2 { margin:0 0 8px; font-size:17px; }
        .settings-panel>p { color:#999; font-size:12px; line-height:1.6; margin:0 0 20px; }
        .backup-note { display:flex; flex-direction:column; gap:6px; padding:14px; border:1px solid #333; border-radius:8px; background:#202020; color:#aaa; font-size:11px; }
        .backup-note span { color:#eee; font-size:13px; }
        .backup-actions { display:flex; flex-wrap:wrap; gap:10px; margin:20px 0; }
        .secondary-button { display:inline-flex; align-items:center; border:1px solid #45454d; border-radius:7px; padding:10px 13px; background:transparent; color:#c8cad0; font-size:10px; cursor:pointer; }
        .account-danger-zone { margin-top:24px; padding:18px; border:1px solid #684747; border-radius:8px; background:#21191a; }
        .account-danger-zone h3 { margin:0 0 6px; color:#e7caca; font-size:13px; }
        .account-danger-zone p,.settings-note { color:#a7a0a0; font-size:11px; line-height:1.6; }
        .delete-account-link { display:inline-flex; margin-top:8px; color:#f0c2c2; font-size:11px; text-decoration:underline; text-underline-offset:3px; }
        .account-legal-links { display:flex; flex-wrap:wrap; gap:18px; margin-top:18px; }
        .account-legal-links a { color:#aeb2bc; font-size:10px; text-decoration:underline; text-underline-offset:3px; }
        @media(max-width:650px) { .settings-panel { padding:16px; } }
      `}</style>
    </AppLayout>
  );
}
