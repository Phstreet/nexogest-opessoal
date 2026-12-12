# Configuração de autenticação e e-mail do NEXO

Este procedimento completa a configuração hospedada do Supabase Auth. A aplicação já possui o callback SSR em `/auth/confirm`; o cadastro permanece fechado até todos os itens abaixo serem concluídos e testados.

## 1. Resend

A variável `RESEND_API_KEY` já está cadastrada como segredo na Vercel para Preview e Production. Não copie a chave para arquivos, logs, GitHub ou variáveis `NEXT_PUBLIC_*`.

Antes de liberar cadastros públicos:

1. Adicione um domínio de envio no Resend.
2. Publique exatamente os registros DNS SPF, DKIM e, se fornecido, DMARC apresentados pelo Resend no provedor DNS do domínio.
3. Aguarde o Resend indicar o domínio como verificado.
4. Use um endereço desse domínio como remetente. Não use `onboarding@resend.dev` para cadastros públicos: o remetente de teste não atende destinatários arbitrários.

## 2. SMTP no Supabase

No projeto **NEXO-DEV** (`mmwkpwspyjvxsennvhic`), abra **Authentication → Emails → SMTP Settings** e habilite o SMTP personalizado:

| Campo | Valor |
|---|---|
| Host | `smtp.resend.com` |
| Port | `465` (SSL) |
| Username | `resend` |
| Password | valor secreto de `RESEND_API_KEY` na Vercel |
| Sender email | endereço do domínio verificado no Resend |
| Sender name | `NEXO` |

Não cole a chave em issues, comentários ou commits. Se o painel exigir reautenticação ou se a chave não estiver mais disponível para consulta, gere uma nova no Resend e atualize o segredo `RESEND_API_KEY` na Vercel; depois use a mesma chave no campo Password do SMTP.

## 3. URLs e confirmação

Em **Authentication → URL Configuration**:

- Defina **Site URL** como o endereço público final do NEXO.
- Inclua na Redirect URLs o endereço público final com `/auth/confirm`.
- Inclua também o endereço público final com `/redefinir-senha`.
- Para desenvolvimento local, inclua `http://localhost:3000/auth/confirm` e `http://localhost:3000/redefinir-senha` se esse ambiente for utilizado.

Em **Authentication → Providers → Email**:

- Mantenha Email habilitado.
- Mantenha **Confirm email** habilitado.
- Não habilite confirmação automática nem desative a verificação do endereço.

## 4. Template "Confirm signup"

Em **Authentication → Email Templates → Confirm signup**, substitua o link de confirmação pelo callback SSR:

```html
<a href="{{ .RedirectTo }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
  Confirmar meu e-mail
</a>
```

O arquivo completo com identidade visual está em [confirm-signup.html](./email-templates/confirm-signup.html). O callback valida o `token_hash` no servidor, grava a sessão em cookies HttpOnly e não expõe o token na URL final.

## 5. Liberação e teste

1. Faça um cadastro de teste com um endereço externo autorizado.
2. Confirme recebimento, remetente, link e redirecionamento para `/entrar?confirmacao=sucesso`.
3. Verifique que o login funciona após a confirmação.
4. Verifique que login antes da confirmação é recusado.
5. Teste reenvio de confirmação e recuperação de senha.
6. Só depois configure `NEXO_SIGNUP_ENABLED=true` no ambiente desejado da Vercel e faça um novo deployment.

**Importante:** a chave Resend guardada na Vercel, isoladamente, não configura o SMTP do Supabase. O painel Supabase precisa receber os dados SMTP e o remetente deve pertencer a um domínio verificado. Não libere o cadastro enquanto isso não estiver comprovado.
