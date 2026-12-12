import Link from "next/link";

export const metadata = {
  title: "Termos de Uso | NEXO",
  description: "Condições para utilizar o NEXO Gestão Pessoal.",
};

const mainStyle = { minHeight: "100vh", padding: "42px 20px", background: "#0c0c0e", color: "#e7e7eb", font: "15px/1.75 Arial, sans-serif" };
const articleStyle = { maxWidth: 820, margin: "0 auto" };
const headingStyle = { margin: "30px 0 8px", fontSize: 19 };
const paragraphStyle = { color: "#b8bac2" };
const linkStyle = { color: "#d8dce4", textDecoration: "underline", textUnderlineOffset: 3 };

export default function TermsPage() {
  return (
    <main style={mainStyle}>
      <article style={articleStyle}>
        <Link href="/entrar" style={linkStyle}>← Voltar ao NEXO</Link>
        <p style={{ marginTop: 34, color: "#9da2ad", fontSize: 10, letterSpacing: 2 }}>NEXO / TRANSPARÊNCIA</p>
        <h1 style={{ margin: "8px 0", fontSize: 34, lineHeight: 1.2 }}>Termos de Uso</h1>
        <p style={{ color: "#858993", fontSize: 12 }}>Última atualização: 12 de dezembro de 2026</p>
        <p style={paragraphStyle}>Ao acessar ou utilizar o NEXO — Gestão Pessoal, você concorda com estes termos. Se não concordar, não utilize o serviço.</p>

        <h2 style={headingStyle}>1. O serviço</h2>
        <p style={paragraphStyle}>O NEXO oferece ferramentas para organizar informações pessoais, financeiras, tarefas, hábitos, compromissos e objetivos. Recursos podem ser alterados, suspensos ou descontinuados para manutenção, segurança ou evolução do produto.</p>

        <h2 style={headingStyle}>2. Conta e segurança</h2>
        <p style={paragraphStyle}>Você é responsável por fornecer informações corretas, proteger suas credenciais e comunicar qualquer uso não autorizado da conta. Não compartilhe sua senha nem permita que terceiros acessem seus dados pessoais.</p>

        <h2 style={headingStyle}>3. Uso adequado</h2>
        <p style={paragraphStyle}>Não utilize o NEXO para atividades ilícitas, tentativa de acesso a contas alheias, interferência na infraestrutura, distribuição de código malicioso ou violação de direitos de terceiros.</p>

        <h2 style={headingStyle}>4. Informações financeiras</h2>
        <p style={paragraphStyle}>O NEXO é uma ferramenta de organização e cálculo com base nos dados inseridos pelo usuário. Não é banco, instituição de pagamento, corretora, consultoria de investimentos, contabilidade ou aconselhamento financeiro. Confira os lançamentos e resultados antes de tomar decisões. O NEXO não garante resultados financeiros.</p>

        <h2 style={headingStyle}>5. Dados, sincronização e backups</h2>
        <p style={paragraphStyle}>Você mantém a responsabilidade pelo conteúdo que insere. A sincronização depende de conexão e disponibilidade dos serviços de infraestrutura. Utilize regularmente os recursos de exportação de backup disponíveis. Não considere o NEXO como seu único arquivo de documentos ou comprovantes.</p>

        <h2 style={headingStyle}>6. Disponibilidade e limitações</h2>
        <p style={paragraphStyle}>O serviço é fornecido conforme disponibilidade técnica. Podem ocorrer interrupções, manutenção, erros ou incompatibilidades. Empregamos medidas razoáveis para proteger os dados, mas não prometemos disponibilidade ininterrupta nem ausência absoluta de falhas.</p>

        <h2 style={headingStyle}>7. Propriedade intelectual</h2>
        <p style={paragraphStyle}>A interface, marca, código e materiais do NEXO são protegidos pelas normas aplicáveis. Você recebe uma autorização limitada, pessoal e revogável para utilizar o serviço conforme estes termos. Seus dados inseridos permanecem associados à sua conta.</p>

        <h2 style={headingStyle}>8. Encerramento e exclusão</h2>
        <p style={paragraphStyle}>Você pode solicitar a exclusão da conta e dos dados associados pela área de configurações ou pela <Link href="/excluir-conta" style={linkStyle}>página de exclusão de conta</Link>. A exclusão é permanente e não pode ser desfeita.</p>

        <h2 style={headingStyle}>9. Alterações</h2>
        <p style={paragraphStyle}>Estes termos podem ser atualizados. A versão vigente será publicada nesta página, com a data da última atualização.</p>

        <h2 style={headingStyle}>10. Legislação</h2>
        <p style={paragraphStyle}>Estes termos são interpretados conforme a legislação brasileira, respeitados os direitos obrigatórios do consumidor e as demais normas aplicáveis.</p>

        <nav style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 36, paddingTop: 20, borderTop: "1px solid #333" }}>
          <Link href="/privacidade" style={linkStyle}>Política de Privacidade</Link>
          <Link href="/excluir-conta" style={linkStyle}>Exclusão de conta</Link>
        </nav>
      </article>
    </main>
  );
}
