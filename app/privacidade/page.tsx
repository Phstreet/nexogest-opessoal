import Link from "next/link";

export const metadata = {
  title: "Política de Privacidade | NEXO",
  description: "Como o NEXO trata, protege e permite excluir seus dados pessoais.",
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <article>
        <Link href="/entrar" className="back-link">← Voltar ao NEXO</Link>
        <p className="eyebrow">NEXO / TRANSPARÊNCIA</p>
        <h1>Política de Privacidade</h1>
        <p className="updated">Última atualização: 12 de dezembro de 2026</p>

        <p>Esta política explica como o NEXO — Gestão Pessoal trata as informações utilizadas para oferecer recursos de organização financeira, rotina, tarefas, hábitos e objetivos.</p>

        <h2>1. Informações tratadas</h2>
        <ul>
          <li><strong>Conta e autenticação:</strong> endereço de e-mail, identificador da conta e dados técnicos necessários para autenticar e manter a sessão. A senha é processada pelo serviço de autenticação e não fica disponível em texto claro para o NEXO.</li>
          <li><strong>Perfil:</strong> nome, data de nascimento, sexo, profissão e renda mensal, quando informados.</li>
          <li><strong>Conteúdo inserido:</strong> lançamentos financeiros, contas, categorias, reservas, tarefas, hábitos, compromissos, metas, preferências e backups criados pelo próprio usuário.</li>
          <li><strong>Dados técnicos:</strong> informações técnicas necessárias à segurança, funcionamento, diagnóstico e métricas de uso do serviço.</li>
        </ul>

        <h2>2. Finalidades</h2>
        <p>Usamos essas informações para autenticar usuários, salvar e sincronizar os dados entre dispositivos, apresentar cálculos e relatórios solicitados, manter preferências, proteger o serviço, corrigir falhas e compreender o desempenho geral da aplicação.</p>

        <h2>3. Armazenamento e fornecedores</h2>
        <p>O NEXO utiliza serviços de infraestrutura para hospedagem, banco de dados, autenticação, entrega de mensagens e métricas técnicas, incluindo Supabase e Vercel e, quando habilitado para mensagens, Resend. Esses fornecedores processam informações necessárias à prestação e à segurança do serviço, conforme suas próprias condições e controles.</p>
        <p>Os dados da conta são associados ao identificador autenticado do usuário. As políticas de segurança do banco restringem o acesso aos dados pessoais de cada conta. Não venda seus dados nem compartilhe sua senha; o NEXO não solicita sua senha por mensagens.</p>

        <h2>4. Compartilhamento</h2>
        <p>Não comercializamos dados pessoais. O compartilhamento ocorre com fornecedores técnicos necessários à operação, quando exigido por lei ou para proteger direitos, usuários e a segurança do serviço. O usuário é responsável por não inserir dados de terceiros sem autorização adequada.</p>

        <h2>5. Segurança</h2>
        <p>Adotamos controles técnicos como conexão criptografada, autenticação, cookies de sessão protegidos no servidor e políticas de acesso por usuário no banco de dados. Nenhum sistema conectado à internet pode garantir segurança absoluta; mantenha seu dispositivo e sua conta protegidos.</p>

        <h2>6. Retenção e exclusão</h2>
        <p>Os dados da conta são mantidos enquanto a conta estiver ativa ou forem necessários à prestação do serviço. Você pode solicitar a exclusão da conta e dos dados associados pela opção disponível nas configurações ou pela página pública abaixo. A exclusão remove os registros da aplicação e encerra o acesso à conta. Cópias técnicas residuais podem permanecer temporariamente em rotinas de backup ou registros de segurança dos fornecedores, conforme os ciclos de retenção aplicáveis.</p>
        <p><Link href="/excluir-conta">Solicitar exclusão da conta e dos dados</Link>.</p>

        <h2>7. Seus controles</h2>
        <p>Você pode consultar e corrigir os dados do perfil, exportar backups disponíveis nas configurações e solicitar a exclusão da conta. A renda mensal é opcional. Não informe dados que não sejam necessários à sua organização pessoal.</p>

        <h2>8. Crianças e adolescentes</h2>
        <p>O NEXO é uma ferramenta de organização pessoal destinada ao público geral e não foi desenvolvido especificamente para crianças. Não incentivamos a criação de contas por menores sem a autorização e supervisão exigidas pela legislação aplicável.</p>

        <h2>9. Alterações desta política</h2>
        <p>Esta política pode ser atualizada para refletir mudanças funcionais, técnicas ou legais. A versão vigente ficará disponível nesta página, com a data da última atualização.</p>

        <h2>10. Contato sobre privacidade</h2>
        <p>Para solicitações relacionadas a dados pessoais, utilize a opção de exclusão de conta ou os canais de suporte disponibilizados dentro do NEXO. Os dados de contato do responsável pelo serviço deverão ser informados nesta seção antes da publicação comercial.</p>

        <nav className="legal-links"><Link href="/termos">Termos de Uso</Link><Link href="/excluir-conta">Exclusão de conta</Link></nav>
      </article>
      <style jsx>{`
        .legal-page{min-height:100vh;padding:42px 20px;background:#0c0c0e;color:#e7e7eb;font:15px/1.75 Arial,sans-serif}
        article{max-width:820px;margin:0 auto}
        .back-link,.legal-page a{color:#d8dce4;text-decoration:underline;text-underline-offset:3px}
        .eyebrow{margin-top:34px;color:#9da2ad;font-size:10px;letter-spacing:2px}
        h1{margin:8px 0;font-size:34px;line-height:1.2}
        h2{margin:30px 0 8px;font-size:19px}
        p,li{color:#b8bac2}
        li{margin:8px 0}
        .updated{font-size:12px;color:#858993}
        .legal-links{display:flex;gap:20px;flex-wrap:wrap;margin-top:36px;padding-top:20px;border-top:1px solid #333}
      `}</style>
    </main>
  );
}
