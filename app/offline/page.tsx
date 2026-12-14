"use client";

export default function OfflinePage() {
  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      padding: 24,
      color: "#f1f1f3",
      background: "#0c0c0e",
      fontFamily: "Arial, sans-serif",
      textAlign: "center",
    }}>
      <section style={{ maxWidth: 420 }}>
        <div style={{ fontSize: 12, letterSpacing: 4, color: "#9da2ad" }}>NEXO</div>
        <h1 style={{ margin: "18px 0 10px", fontSize: 25 }}>Você está sem conexão</h1>
        <p style={{ color: "#a3a3aa", lineHeight: 1.7 }}>
          Seus dados pessoais não são armazenados pelo modo offline. Reconecte-se à internet
          para acessar e sincronizar suas informações com segurança.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            marginTop: 18,
            padding: "12px 18px",
            border: "1px solid #b7bbc4",
            borderRadius: 7,
            color: "#111",
            background: "#d9dce2",
            fontWeight: 700,
          }}
        >
          Tentar novamente
        </button>
      </section>
    </main>
  );
}
