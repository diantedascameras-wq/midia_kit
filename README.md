# Mídia Kit Carlos Rissotto, com Instagram ao vivo

Site estático + duas funções no Vercel:

- `api/instagram.js` busca seguidores e os números dos 3 reels em destaque (views, likes, shares). Cache de 1 hora.
- `api/refresh-token.js` renova o token do Instagram toda segunda-feira, às 9h de Brasília.

Enquanto o token não estiver configurado, o site mostra os números fixos de antes. Nada quebra.

---

## Parte 1: gerar o token na Meta (uma vez só)

1. **Conta profissional.** No app do Instagram, confira se o @diantedascameras é conta de **Criador** ou **Empresa**: Configurações > Tipo de conta e ferramentas.
2. Entre em **developers.facebook.com** com seu Facebook e clique em **Meus apps > Criar app**.
3. No caso de uso, escolha a opção do **Instagram** ("Gerenciar mensagens e conteúdo no Instagram"). Tipo de app: **Empresa**. Dê um nome, por exemplo "Mídia Kit".
4. No painel do app, abra **Instagram > Configuração da API com login do Instagram**.
5. Na etapa **Gerar tokens de acesso**, clique em **Adicionar conta**, entre com o @diantedascameras e autorize as permissões, incluindo as de **insights**. Elas liberam views e compartilhamentos.
6. Clique em **Gerar token** e copie o código (começa com `IGAA...`). Ele vale 60 dias.

O app pode ficar em **modo de desenvolvimento**. Como só a sua conta será lida, não precisa de revisão da Meta.

Se a Meta pedir que a conta seja testadora: em **Funções do app > Funções**, adicione o @diantedascameras como **Testador do Instagram**. Depois, no Instagram, aceite em Configurações > Apps e sites > Convites de testador.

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

## Parte 3: renovação automática do token (recomendado)

Sem esta parte, você precisa repetir a Parte 1, passo 6, a cada 60 dias e trocar o `IG_ACCESS_TOKEN`.

1. No Vercel, vá em **Storage > Create Database > Edge Config**, crie e conecte ao projeto. A variável `EDGE_CONFIG` é criada sozinha.
2. Dentro do Edge Config, em **Items**, adicione a chave `ig_access_token` com o token como valor, entre aspas: `"IGAA..."`.
3. Em **Account Settings > Tokens**, crie um token do Vercel e salve no projeto como a variável `VERCEL_API_TOKEN`.
   Se o projeto estiver dentro de um time, crie também `VERCEL_TEAM_ID` com o ID do time (fica em Team Settings).
4. Faça **Redeploy** de novo.

Toda segunda-feira o Vercel chama `/api/refresh-token`, renova o token na Meta e grava o novo no Edge Config.

---

## Se algo não aparecer

| O que você vê | O que fazer |
|---|---|
| `/api/instagram` mostra "Token do Instagram não configurado" | Confira o nome da variável `IG_ACCESS_TOKEN` e faça Redeploy. |
| Erro com "Invalid OAuth access token" | O token expirou ou foi copiado incompleto. Gere de novo (Parte 1, passo 6). |
| Seguidores aparecem, mas views e shares continuam fixos | Faltou autorizar as permissões de insights no passo 5. Gere o token de novo marcando essas permissões. |
| Os cases não trocam a capa | Confira se os reels ainda existem no perfil com os mesmos links. |

O código-fonte legível está em `src/MediaKit.jsx`. Para trocar os reels em destaque, a lista é `FEATURED_SHORTCODES` (o código depois de `/reel/` ou `/p/` no link do post). O `app.js` é a versão compilada desse arquivo.
