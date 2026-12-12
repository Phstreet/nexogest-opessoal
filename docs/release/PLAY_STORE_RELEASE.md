# Publicação do NEXO na Google Play

## Estratégia escolhida

O NEXO é uma aplicação Next.js hospedada. A rota recomendada para Android é uma **Trusted Web Activity (TWA)**, gerada com Bubblewrap, que abre o NEXO em tela cheia usando o navegador confiável do Android. Isso evita manter uma segunda implementação Android das telas e mantém os dados no Supabase.

A TWA só deve ser criada depois de o domínio público definitivo estar ativo, com HTTPS, PWA validada e Digital Asset Links configurado. O domínio previsto para o produto é `https://nexopessoal.com`. **Na revisão atual, esse domínio ainda não está conectado ao projeto NEXO na Vercel**; apenas o domínio `vercel.app` está anexado. Não alterei DNS nem conectei o domínio porque isso pode redirecionar tráfego público de produção. O proprietário precisa concluir a conexão no painel do registrador/Vercel e validar HTTPS antes de gerar o pacote final.

## 1. Pré-requisitos

- Conta Google Play Console de desenvolvedor concluída e verificada.
- Domínio próprio ativo e HTTPS válido.
- Node.js LTS, Java JDK compatível, Android SDK e Android Build Tools.
- Ícones finais em PNG: 192×192 e 512×512 para o manifesto, além do ícone de loja 512×512 (PNG 32-bit com alpha, até 1 MB).
- Política de Privacidade pública e URL de exclusão de conta.
- Capturas de tela reais do aplicativo e textos finais da ficha da loja.

## 2. Validar a PWA

Depois de publicar a versão web no domínio definitivo, verifique:

- `https://nexopessoal.com/manifest.webmanifest` retorna JSON válido.
- `https://nexopessoal.com/sw.js` retorna JavaScript (não uma página de login).
- `https://nexopessoal.com/offline` abre sem autenticação.
- Os ícones do manifesto carregam sem redirecionamento.
- O app abre em modo standalone e a navegação autenticada continua funcionando.
- O modo offline mostra somente a página de indisponibilidade; respostas autenticadas e dados pessoais nunca são armazenados pelo service worker.

## 3. Gerar o projeto Android com Bubblewrap

No computador com Android SDK/JDK instalado:

```bash
npm install --global @bubblewrap/cli
mkdir nexo-android
cd nexo-android
bubblewrap init --manifest=https://nexopessoal.com/manifest.webmanifest
```

No assistente, confirme os dados do NEXO e use um identificador de pacote permanente, por exemplo `com.nexopessoal.app`. Não altere esse identificador depois da primeira publicação.

A partir de 31 de agosto de 2026, novos aplicativos e atualizações comuns precisam direcionar Android 16 / API 36 ou superior. Confirme o `targetSdkVersion` gerado pelo Bubblewrap e atualize o projeto Android se necessário antes do build.

Gere os artefatos:

```bash
bubblewrap build
```

O Bubblewrap gera `app-release-bundle.aab` (arquivo para enviar à Play Console) e `app-release-signed.apk` (instalação de teste).

**Assinatura:** guarde o arquivo keystore e suas senhas em local seguro, com cópia de segurança offline. Nunca envie keystore, senhas ou arquivos de serviço ao GitHub. A perda da chave pode impedir atualizações se a mesma chave for necessária.

## 4. Configurar Digital Asset Links

Depois de gerar o projeto, obtenha a impressão digital SHA-256 do certificado de assinatura usado pela TWA. Crie o arquivo:

`https://nexopessoal.com/.well-known/assetlinks.json`

O endpoint `/.well-known/assetlinks.json` já está implementado no NEXO e monta a resposta usando variáveis de ambiente. Ele retorna HTTP 503 enquanto não houver certificado real configurado; assim, o app não publica uma impressão digital fictícia. Configure na Vercel (Preview/Beta primeiro e Production somente após autorização):\n\n- `NEXO_ANDROID_PACKAGE_NAME=com.nexopessoal.app`\n- `NEXO_ANDROID_SHA256_CERT_FINGERPRINTS=AA:BB:...` (uma ou mais impressões digitais SHA-256 reais, separadas por vírgula)\n\nO conteúdo esperado, depois da configuração, segue este formato:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.nexopessoal.app",
      "sha256_cert_fingerprints": ["SUBSTITUIR_PELA_IMPRESSAO_SHA256_REAL"]
    }
  }
]
```

Você também pode gerar o arquivo com o próprio Bubblewrap após configurar o projeto:

```bash
bubblewrap fingerprint list
bubblewrap fingerprint generateAssetLinks --output=assetlinks.json
```

Não crie um arquivo estático com placeholder. O endpoint já implementado responde em `https://nexopessoal.com/.well-known/assetlinks.json` depois que as variáveis forem configuradas. Use a impressão digital SHA-256 do certificado de assinatura do app distribuído pela Google Play (certificado de assinatura de apps da Play, não confundir com a chave de upload). Valide HTTP 200, JSON e associação do domínio antes de enviar o AAB.

## 5. Play Console

1. Crie o aplicativo na Play Console e selecione Português (Brasil).
2. Envie `app-release-bundle.aab` para a faixa de teste interno.
3. Instale em dispositivos Android reais e valide login, cadastro, confirmação de e-mail, recuperação de senha, sincronização, navegação, links externos e exclusão de conta.
4. Preencha a ficha da loja: nome, descrição curta e completa, ícone 512×512, gráfico de destaque e capturas de tela reais.
5. Preencha App access, classificação de conteúdo, público-alvo, anúncios, Data safety, segurança dos dados e declarações aplicáveis.
6. Informe a Política de Privacidade: `https://nexopessoal.com/privacidade`.
7. Informe o recurso web de exclusão: `https://nexopessoal.com/excluir-conta`.
8. Envie para revisão somente depois de todos os testes e declarações estarem corretos.

Contas pessoais de desenvolvedor criadas após 13 de novembro de 2023 precisam concluir um teste fechado com pelo menos 12 participantes inscritos continuamente por 14 dias e solicitar acesso à produção, conforme os requisitos da Play Console.

## 6. Antes da produção

- Confirmar o responsável legal pelo aplicativo e os dados de contato que serão publicados.
- Revisar a Política de Privacidade com os dados reais do operador e fornecedores habilitados.
- Gerar ícones PNG finais e capturas de tela reais; SVGs do repositório são recursos vetoriais de desenvolvimento, não substituem o ícone PNG obrigatório da ficha da loja.
- Confirmar que a exclusão de conta foi testada em conta descartável no projeto Beta e que remove todas as tabelas associadas. O teste automatizado atual simula a resposta da API; ele não substitui a validação destrutiva em conta descartável real.
- Executar os testes de segurança RLS no projeto de teste e corrigir os segredos ausentes do GitHub Actions sem expor chaves administrativas.
- Não publicar com o cadastro público aberto antes de validar SMTP, domínio de envio e fluxo de confirmação.

## Fontes oficiais

- [Trusted Web Activity — Quick Start](https://developer.chrome.com/docs/android/trusted-web-activity/quick-start)
- [Bubblewrap CLI](https://github.com/GoogleChromeLabs/bubblewrap)
- [Requisitos de API da Google Play](https://developer.android.com/google/play/requirements/target-sdk)
- [Política de dados e exclusão de conta](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Requisitos de teste para contas pessoais](https://support.google.com/googleplay/android-developer/answer/14151465)

## 7. Texto inicial para a ficha da loja

**Nome:** NEXO — Gestão Pessoal

**Descrição curta (até 80 caracteres):**
Organize finanças, tarefas, hábitos e objetivos em um só lugar.

**Descrição completa (rascunho):**

O NEXO ajuda você a organizar sua vida financeira e pessoal em um só lugar.

**FINANÇAS**
- Registre receitas e despesas.
- Organize contas, categorias e reservas.
- Acompanhe valores pagos, pendentes e recebidos.
- Consulte indicadores e relatórios com base nos seus lançamentos.

**ROTINA E PRODUTIVIDADE**
- Organize tarefas e compromissos.
- Acompanhe hábitos e metas pessoais.
- Planeje prioridades e acompanhe sua evolução.

**SEUS DADOS**
- Acesse sua conta em diferentes dispositivos.
- Sincronize seus dados com autenticação.
- Consulte e exporte backups disponíveis.
- Gerencie suas informações e solicite a exclusão da conta.

O NEXO é uma ferramenta de organização pessoal. Não é banco, não movimenta dinheiro, não acessa contas bancárias e não oferece recomendação de investimento.

**Categoria sugerida:** Produtividade. Confirme a categoria final na Play Console conforme o posicionamento comercial do produto.

Não publique esta descrição antes de conferir se todos os recursos listados estão disponíveis e funcionando na versão que será enviada à loja.

\n## 8. Variáveis de ambiente para liberação\n\nConfigure somente valores reais, nunca exemplos:\n\n| Variável | Ambiente | Finalidade |\n| --- | --- | --- |\n| `NEXO_LEGAL_OPERATOR` | Vercel Production | Nome/razão social do responsável legal exibido na Política de Privacidade. |\n| `NEXO_PRIVACY_EMAIL` | Vercel Production | E-mail público de privacidade e solicitações LGPD. |\n| `NEXO_ANDROID_PACKAGE_NAME` | Vercel Production | Identificador definitivo do aplicativo Android. |\n| `NEXO_ANDROID_SHA256_CERT_FINGERPRINTS` | Vercel Production | SHA-256 real do certificado de assinatura Play App Signing. |\n\nNão copie segredos de assinatura, keystore ou senhas para variáveis públicas `NEXT_PUBLIC_*`, arquivos versionados ou logs de CI. A chave de upload e a chave de assinatura do Google Play são diferentes quando o Play App Signing está habilitado.\n\n## 9. Capturas de tela exigidas para a ficha\n\nAs capturas devem ser obtidas da versão final executando em dispositivo/emulador Android, com dados de demonstração fictícios e sem informações pessoais reais. Conjunto mínimo de telas a produzir e revisar:\n\n1. Central do Dia (visão geral).\n2. Painel financeiro com receitas, despesas e saldo demonstrativos.\n3. Lançamentos e contas.\n4. Tarefas e rotina.\n5. Hábitos e metas.\n6. Tela de perfil/configurações e controles de dados.\n\nNão usar mockups que inventem telas ou recursos não presentes no app. Não capturar dados reais de usuários. A ficha só deve ser marcada como concluída depois que os arquivos finais forem exportados nas dimensões aceitas pela Play Console.\n