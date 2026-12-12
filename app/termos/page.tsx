import Link from "next/link";

export const metadata = {
  title: "Termos de Uso | NEXO",
  description: "Condições para utilizar o NEXO Gestão Pessoal.",
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <article>
        <Link href="/entrar" className="back-link">← Voltar ao NEXO</Link>
        <p className="eyebrow">NEXO / TRANSPARÊNCIA</p>
        <h1>Termos de Uso</h1>
        <p className="updated">Última atualização: 12 de dezembro de 2026</p>
        <p>Ao acessar ou utilizar o NEXO — Gestão Pessoal, você concorda com estes termos. Se não concordar, não utilize o serviço.</p>

        <h2>1. O serviço</h2>
        <p>O NEXO oferece ferramentas para organizar informações pessoais, financeiras, tarefas, hábitos, compromissos e objetivos. Recursos podem ser alterados, suspensos ou descontinuados para manutenção, segurança ou evolução do produto.</p>

        <h2>2. Conta e segurança</h2>
        <p>Você é responsável por fornecer informações corretas, proteger suas credenciais e comunicar qualquer uso não autorizado da conta. Não compartilhe sua senha nem permita que terceiros acessem seus dados pessoais.</p>

        <h2>3. Uso adequado</h2>
        <p>Não utilize o NEXO para atividades ilícitas, tentativa de acesso a contas alheias, interferência na infraestrutura, distribuição de código malicioso ou violação de direitos de terceiros.</p>

        <h2>4. Informações financeiras</h2>
        <p>O NEXO é uma ferramenta de organização e cálculo com base nos dados inseridos pelo usuário. Não é banco, instituição de pagamento, corretora, consultoria de investimentos, contabilidade ou aconselhamento financeiro. Confira os lançamentos e resultados antes de tomar decisões. O NEXO não garante resultados financeiros.</p>

        <h2>5. Dados, sincronização e backups</h2>
        <p>Você mantém a responsabilidade pelo conteúdo que insere. A sincronização depende de conexão e disponibilidade dos serviços de infraestrutura. Utilize regularmente os recursos de exportação de backup disponíveis. Não considere o NEXO como seu único arquivo de documentos ou comprovantes.</p>

        <h2>6. Disponibilidade e limitações</h2>
        <p>O serviço é fornecido conforme disponibilidade técnica. Podem ocorrer interrupções, manutenção, erros ou incompatibilidades. Empregamos medidas razoáveis para proteger os dados, mas não prometemos disponibilidade ininterrupta nem ausência absoluta de falhas.</p>

        <h2>7. Propriedade intelectual</h2>
        <p>A interface, marca, código e materiais do NEXO são protegidos pelas normas aplicáveis. Você recebe uma autorização limitada, pessoal e revogável para utilizar o serviço conforme estes termos. Seus dados inseridos permanecem associados à sua conta.</p>

        <h2>8. Encerramento e exclusão</h2>
        <p>Você pode solicitar a exclusão da conta e dos dados associados pela área de configurações ou pela <Link href="/excluir-conta">página de exclusão de conta</Link>. A exclusão é permanente e não pode ser desfeita.</p>

        <h2>9. Alterações</h2>
        <p>Estes termos podem ser atualizados. A versão vigente será publicada nesta página, com a data da última atualização.</p>

        <h2>10. Legislação</h2>
        <p>Estes termos são interpretados conforme a legislação brasileira, respeitados os direitos obrigatórios do consumidor e as demais normas aplicáveis.</p>

        <nav className="legal-links"><Link href="/privacidade">Política de Privacidade</Link><Link href="/excluir-conta">Exclusão de conta</Link></nav>
      </article>
      <style jsx>{`
        .legal-page{min-height:100vh;padding:42px 20px;background:#0c0c0e;color:#e7e7eb;font:15px/1.75 Arial,sans-serif}
        article{max-width:820px;margin:0 auto}
        .back-link,.legal-page a{color:#d8dce4;text-decoration:underline;text-underline-offset:3px}
        .eyebrow{margin-top:34px;color:#9da2ad;font-size:10px;letter-spacing:2px}
        h1{margin:8px 0;font-size:34px;line-height:1.2}
        h2{margin:30px 0 8px;font-size:19px}
        p{color:#b8bac2}
        .updated{font-size:12px;color:#858993}
        .legal-links{display:flex;gap:20px;flex-wrap:wrap;margin-top:36px;padding-top:20px;border-top:1px solid #333}
      `}</style>
    </main>
  );
}
