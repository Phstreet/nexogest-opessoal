import Link from "next/link";

export const metadata = {
  title: "Política de Privacidade | NEXO",
  description: "Como o NEXO trata, protege e permite excluir seus dados pessoais.",
};

const mainStyle = { minHeight: "100vh", padding: "42px 20px", background: "#0c0c0e", color: "#e7e7eb", font: "15px/1.75 Arial, sans-serif" };
const articleStyle = { maxWidth: 820, margin: "0 auto" };
const headingStyle = { margin: "30px 0 8px", fontSize: 19 };
const paragraphStyle = { color: "#b8bac2" };
const linkStyle = { color: "#d8dce4", textDecoration: "underline", textUnderlineOffset: 3 };

export default function PrivacyPage() {\n  const legalOperator = process.env.NEXO_LEGAL_OPERATOR?.trim();\n  const privacyContactEmail = process.env.NEXO_PRIVACY_EMAIL?.trim();
  return (
    <main style={mainStyle}>
      <article style={articleStyle}>
        <Link href="/entrar" style={linkStyle}>← Voltar ao NEXO</Link>
        <p style={{ marginTop: 34, color: "#9da2ad", fontSize: 10, letterSpacing: 2 }}>NEXO / TRANSPARÊNCIA</p>
        <h1 style={{ margin: "8px 0", fontSize: 34, lineHeight: 1.2 }}>Política de Privacidade</h1>
        <p style={{ color: "#858993", fontSize: 12 }}>Última atualização: 12 de dezembro de 2026</p>

        <p style={paragraphStyle}>Esta política explica como o NEXO — Gestão Pessoal trata as informações utilizadas para oferecer recursos de organização financeira, rotina, tarefas, hábitos e objetivos.</p>

        <h2 style={headingStyle}>1. Informações tratadas</h2>
        <ul style={paragraphStyle}>
          <li><strong>Conta e autenticação:</strong> endereço de e-mail, identificador da conta e dados técnicos necessários para autenticar e manter a sessão. A senha é processada pelo serviço de autenticação e não fica disponível em texto claro para o NEXO.</li>
          <li><strong>Perfil:</strong> nome, data de nascimento, sexo, profissão e renda mensal, quando informados.</li>
          <li><strong>Conteúdo inserido:</strong> lançamentos financeiros, contas, categorias, reservas, tarefas, hábitos, compromissos, metas, preferências e backups criados pelo próprio usuário.</li>
          <li><strong>Dados técnicos:</strong> informações técnicas necessárias à segurança, funcionamento, diagnóstico e métricas de uso do serviço.</li>
        </ul>

        <h2 style={headingStyle}>2. Finalidades</h2>
        <p style={paragraphStyle}>Usamos essas informações para autenticar usuários, salvar e sincronizar os dados entre dispositivos, apresentar cálculos e relatórios solicitados, manter preferências, proteger o serviço, corrigir falhas e compreender o desempenho geral da aplicação.</p>

        <h2 style={headingStyle}>3. Armazenamento e fornecedores</h2>
        <p style={paragraphStyle}>O NEXO utiliza serviços de infraestrutura para hospedagem, banco de dados, autenticação, entrega de mensagens e métricas técnicas, incluindo Supabase e Vercel e, quando habilitado para mensagens, Resend. Esses fornecedores processam informações necessárias à prestação e à segurança do serviço, conforme suas próprias condições e controles.</p>
        <p style={paragraphStyle}>Os dados da conta são associados ao identificador autenticado do usuário. As políticas de segurança do banco restringem o acesso aos dados pessoais de cada conta. O NEXO não solicita sua senha por mensagens; nunca compartilhe suas credenciais.</p>

        <h2 style={headingStyle}>4. Compartilhamento</h2>
        <p style={paragraphStyle}>Não comercializamos dados pessoais. O compartilhamento ocorre com fornecedores técnicos necessários à operação, quando exigido por lei ou para proteger direitos, usuários e a segurança do serviço. O usuário é responsável por não inserir dados de terceiros sem autorização adequada.</p>

        <h2 style={headingStyle}>5. Segurança</h2>
        <p style={paragraphStyle}>Adotamos controles técnicos como conexão criptografada, autenticação, cookies de sessão protegidos no servidor e políticas de acesso por usuário no banco de dados. Nenhum sistema conectado à internet pode garantir segurança absoluta; mantenha seu dispositivo e sua conta protegidos.</p>

        <h2 style={headingStyle}>6. Retenção e exclusão</h2>
        <p style={paragraphStyle}>Os dados da conta são mantidos enquanto a conta estiver ativa ou forem necessários à prestação do serviço. Você pode solicitar a exclusão da conta e dos dados associados pela opção disponível nas configurações ou pela página pública abaixo. A exclusão remove os registros da aplicação e encerra o acesso à conta. Cópias técnicas residuais podem permanecer temporariamente em rotinas de backup ou registros de segurança dos fornecedores, conforme os ciclos de retenção aplicáveis.</p>
        <p style={paragraphStyle}><Link href="/excluir-conta" style={linkStyle}>Solicitar exclusão da conta e dos dados</Link>.</p>

        <h2 style={headingStyle}>7. Seus controles</h2>
        <p style={paragraphStyle}>Você pode consultar e corrigir os dados do perfil, exportar backups disponíveis nas configurações e solicitar a exclusão da conta. A renda mensal é opcional. Não informe dados que não sejam necessários à sua organização pessoal.</p>

        <h2 style={headingStyle}>8. Crianças e adolescentes</h2>
        <p style={paragraphStyle}>O NEXO é uma ferramenta de organização pessoal destinada ao público geral e não foi desenvolvido especificamente para crianças. Não incentivamos a criação de contas por menores sem a autorização e supervisão exigidas pela legislação aplicável.</p>

        <h2 style={headingStyle}>9. Alterações desta política</h2>
        <p style={paragraphStyle}>Esta política pode ser atualizada para refletir mudanças funcionais, técnicas ou legais. A versão vigente ficará disponível nesta página, com a data da última atualização.</p>

        <h2 style={headingStyle}>10. Contato sobre privacidade</h2>
        <p style={paragraphStyle}><strong>Responsável pelo NEXO:</strong> {legalOperator || "Identificação legal ainda não configurada."}</p>\n        <p style={paragraphStyle}><strong>Contato para privacidade e solicitações LGPD:</strong> {privacyContactEmail ? <a href={`mailto:${privacyContactEmail}`} style={linkStyle}>{privacyContactEmail}</a> : "Canal de contato ainda não configurado."}</p>\n        {(!legalOperator || !privacyContactEmail) && <p role="alert" style={{ ...paragraphStyle, color: "#e5b66d" }}>Configuração obrigatória pendente: defina NEXO_LEGAL_OPERATOR e NEXO_PRIVACY_EMAIL no ambiente de produção antes de enviar o aplicativo à Google Play.</p>}

        <nav style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 36, paddingTop: 20, borderTop: "1px solid #333" }}>
          <Link href="/termos" style={linkStyle}>Termos de Uso</Link>
          <Link href="/excluir-conta" style={linkStyle}>Exclusão de conta</Link>
        </nav>
      </article>
    </main>
  );
}
