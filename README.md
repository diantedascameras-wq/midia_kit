# Mídia Kit Carlos Rissotto, com Instagram ao vivo

Site estático + duas funções no Vercel:

- `api/instagram.js` busca seguidores e os números dos 3 reels em destaque (views, likes, shares). Cache de 1 hora.
- `api/refresh-token.js` renova o token toda segunda-feira, às 9h de Brasília, quando ele for do tipo que expira.

Enquanto o token não estiver configurado, o site mostra os números fixos de antes. Nada quebra.

---

## Parte 1: gerar o token na Meta (uma vez só)

Apps criados na Meta a partir de 2026 usam um **token de usuário do sistema**, que **não expira**.

Já feito: conta de desenvolvedor, app **Midia Kit Rissotto** e ligação ao portfólio empresarial **diantedascameras**, dono do @diantedascameras.

1. Abra **business.facebook.com > Configurações > Usuários > Usuários do sistema** no portfólio **diantedascameras**.
2. Clique em **Adicionar**, dê um nome (por exemplo "site-midia-kit") e escolha a função **Funcionário**.
3. No usuário criado, clique em **Atribuir ativos** e marque:
   - **Apps > Midia Kit Rissotto**, com controle total;
   - **Contas do Instagram > @diantedascameras**, com acesso a conteúdo e insights.
4. Clique em **Gerar token**, escolha o app **Midia Kit Rissotto**, validade **Nunca** e só estas permissões: `instagram_basic`, `instagram_manage_insights` e `pages_read_engagement`.
5. Copie o token (começa com `EAA...`). Ele aparece uma vez só.

O ID da conta do Instagram (`17841467058318090`) já está no código. Não precisa configurar.

---

## Parte 2: publicar no GitHub e no Vercel

1. No repositório do GitHub, apague o `index.html` antigo.
2. Clique em **Add file > Upload files** e arraste **todo o conteúdo desta pasta**: as pastas `api` e `img` e todos os arquivos soltos. As pastas precisam continuar existindo, com os mesmos nomes.
3. No Vercel, abra o projeto e vá em **Settings > Environment Variables**. Crie:
   - `IG_ACCESS_TOKEN`: o token da Parte 1.
   - `CRON_SECRET`: qualquer sequência longa e aleatória, por exemplo `diantedascameras-8f3k2m9q7x`.
4. Em **Deployments**, clique nos três pontinhos do último deploy e em **Redeploy**.
5. Teste abrindo `https://SEU-SITE.vercel.app/api/instagram?featured=DU8d0NHjkCD`. Se aparecer `"ok":true` com seus seguidores, está funcionando. No site aparece o selo verde **"Ao vivo"** no card do Instagram.

---

## Parte 3: renovação do token

Com o token de usuário do sistema (`EAA...`), **não há nada a renovar**: ele não expira. O agendamento semanal só confirma isso.

O Edge Config só é necessário se um dia você trocar para um token do login do Instagram (`IGAA...`), que vence a cada 60 dias.

---

## Se algo não aparecer

| O que você vê | O que fazer |
|---|---|
| `/api/instagram` mostra "Token do Instagram não configurado" | Confira o nome da variável `IG_ACCESS_TOKEN` e faça Redeploy. |
| Erro com "Invalid OAuth access token" | O token foi copiado incompleto ou o usuário do sistema foi removido. Gere de novo (Parte 1, passo 4). |
| Seguidores aparecem, mas views e shares continuam fixos | Faltou a permissão `instagram_manage_insights` no passo 4. Gere o token de novo marcando essas permissões. |
| Os cases não trocam a capa | Confira se os reels ainda existem no perfil com os mesmos links. |

O código-fonte legível está em `src/MediaKit.jsx`. Para trocar os reels em destaque, a lista é `FEATURED_SHORTCODES` (o código depois de `/reel/` ou `/p/` no link do post). O `app.js` é a versão compilada desse arquivo.
