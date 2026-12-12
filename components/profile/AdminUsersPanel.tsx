"use client";

import { useCallback, useEffect, useState } from "react";

type AdminUser = {
  user_id: string;
  email: string | null;
  registered_at: string;
  full_name: string | null;
  display_name: string | null;
  profession: string | null;
};

export default function AdminUsersPanel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Acesso não autorizado.");
      setUsers(Array.isArray(payload.users) ? payload.users : []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha ao consultar usuários.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadUsers(); }, [loadUsers]);

  return (
    <section className="profile-panel admin-users-panel">
      <div className="profile-section-title">
        <div><span>ÁREA RESTRITA / ADMINISTRADOR</span><h2>Usuários cadastrados</h2></div>
        <button type="button" className="admin-refresh" onClick={() => void loadUsers()} disabled={loading}>
          {loading ? "Atualizando..." : "Atualizar lista"}
        </button>
      </div>
      <div className="admin-users-meta">
        <strong>{users.length}</strong>
        <span>{users.length === 1 ? "conta cadastrada" : "contas cadastradas"}</span>
      </div>
      {error ? <p className="admin-error" role="alert">{error}</p> : loading ? (
        <p className="admin-muted">Carregando cadastros...</p>
      ) : users.length === 0 ? (
        <p className="admin-muted">Ainda não há contas cadastradas no NEXO Beta.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-users-table">
            <thead><tr><th>Nome</th><th>E-mail</th><th>Profissão</th><th>Cadastro</th></tr></thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.user_id}>
                  <td>{user.full_name || user.display_name || "Nome não informado"}</td>
                  <td>{user.email || "—"}</td>
                  <td>{user.profession || "—"}</td>
                  <td>{new Date(user.registered_at).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="admin-privacy-note">Área exclusiva do administrador. Os demais usuários não têm permissão para consultar esta relação.</p>
      <style jsx>{`
        .admin-users-panel { margin-top:14px; }
        .admin-refresh { min-height:34px; padding:0 12px; border:1px solid #45454d; border-radius:7px; color:#e5e7eb; background:#242428; font-size:10px; }
        .admin-refresh:disabled { opacity:.55; cursor:wait; }
        .admin-users-meta { display:flex; align-items:baseline; gap:8px; margin:0 0 14px; color:#92939a; font-size:11px; }
        .admin-users-meta strong { color:#f1f1f3; font-size:22px; }
        .admin-table-wrap { width:100%; overflow-x:auto; }
        .admin-users-table { width:100%; border-collapse:collapse; text-align:left; font-size:11px; }
        .admin-users-table th { padding:10px 9px; color:#92939a; border-bottom:1px solid #38383e; font-size:9px; text-transform:uppercase; letter-spacing:.06em; white-space:nowrap; }
        .admin-users-table td { padding:12px 9px; color:#d5d6da; border-bottom:1px solid #29292f; }
        .admin-muted,.admin-error { color:#92939a; font-size:11px; }
        .admin-error { color:#e2b6b6; }
        .admin-privacy-note { margin:13px 0 0; color:#777b84; font-size:9px; line-height:1.5; }
      `}</style>
    </section>
  );
}
