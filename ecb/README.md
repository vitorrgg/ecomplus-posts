# Rotina ECB — pautas do E-Commerce Brasil no Instagram

Toda semana, três matérias recentes do portal [E-Commerce Brasil](https://www.ecommercebrasil.com.br/),
de temas diferentes, servem de **pauta** pra carrosséis de análise original da e-com.plus — o tema do
artigo cruzado com a realidade de quem tem loja própria e com os recursos da
plataforma (lista em [`recursos.md`](recursos.md)). Não é resumo e não cita fonte
nem autor; números entram com o nome de quem fez o estudo. Os posts saem com a
identidade visual da marca no Instagram [@ecomplus.io](https://www.instagram.com/ecomplus.io).

```
segunda 09:00        geração          lê o feed → escolhe 3 pautas → análises (Claude Code, plano Max) → PNG + JPEG → commit na fila
                                      + 1 post da série do livro (pauta de ecb/livro/pautas.json)
seg/qua/sex 12:00    ecb-publicar.yml publica a próxima análise da fila no Instagram → registra no histórico
quinta 12:00         ecb-publicar.yml publica o próximo post da série do livro
```

Na segunda, o post gerado às 09:00 já sai às 12:00 do mesmo dia; os outros dois
esperam quarta e sexta.

A **geração** roda pelo Claude Code, que usa a assinatura Max (sem chave de API,
sem cobrança à parte), em um de dois lugares — os dois deixam o mesmo resultado
comitado no repo:

- **Rotina na nuvem do Claude Code** (recomendado): agendada em
  https://claude.ai/code/routines, roda toda segunda 09:00 num sandbox com o repo,
  escreve as análises, renderiza e comita. Não depende de máquina ligada.
- **Local**: `scripts/ecb/semana-local.sh` faz o mesmo na sua máquina chamando
  `claude -p`; dá pra agendar no Agendador de Tarefas do Windows ou rodar na mão.

A **publicação** continua no GitHub Actions, que só precisa dos segredos do
Instagram. O workflow `ecb-semanal.yml` (geração pela API paga) ficou como opção
manual, sem agenda.

## Peças

| Arquivo | O que faz |
|---|---|
| `scripts/ecb/pautas.mjs` | Lê o [feed RSS](https://www.ecommercebrasil.com.br/feed) (cerca de 30 matérias, com o texto completo) e lista as ainda não usadas. Com `--escolher <urls> --temas <temas>`, grava as pautas da semana em `ecb/semanas/<segunda>.json` e recusa tema repetido. Sem a escolha, vale uma seleção automática por palavras-chave, que é o que `semana.mjs` (geração local e pela API) usa. Os textos das candidatas ficam em `ecb/rascunho/`, fora do git. |
| `scripts/ecb/mais-lidos.mjs` | Nome antigo do coletor, mantido para o prompt antigo da rotina não quebrar. Chama `pautas.mjs`. |
| `scripts/ecb/gerar-briefs.mjs` | Pra cada artigo, obtém uma análise original em 5 a 7 slides + legenda (saída estruturada, `claude-opus-5`), com o penúltimo slide cruzando o tema com recursos da e-com.plus. Três vias: `--via claude-code` (padrão, `claude -p` local), `--via api` (SDK, precisa de `ANTHROPIC_API_KEY`) ou `--from-json` (JSONs já escritos, é o que a rotina na nuvem usa). Escreve `posts/<slug>/brief.md` e `legenda.txt`, registra em `ecb/historico.json` e enfileira em `ecb/fila.json`. |
| `scripts/ecb/capas.mjs` | Impede foto de capa repetida na grade do perfil: a capa nova não pode repetir nenhuma das últimas 12 (publicados + fila), nem a de outro post do mesmo lote. `gerar-briefs.mjs` recusa o lote com a lista de fotos livres, e `pautas.mjs` já grava essa lista em `capasLivres`. `node scripts/ecb/capas.mjs` mostra a grade e aponta repetições. |
| `ecb/PROMPT.md` | As regras editoriais. É o mesmo texto pro `claude -p`, pra API e pra rotina na nuvem — editar aqui muda o tom e a estrutura dos posts. |
| `ecb/recursos.md` | Lista de recursos da e-com.plus que a Claude pode citar. Editar aqui muda o que ela sabe da plataforma. |
| `ecb/ESQUEMA.json` | Formato de saída (derivado do zod em `gerar-briefs.mjs`; regravar com `npm run ecb:esquema` se mudar os campos). |
| `ecb/saidas/<segunda>/` | JSONs escritos pela rotina na nuvem antes de virarem brief. |
| `scripts/ecb/semana-local.sh` | Geração local completa com commit e push, pra agendar na sua máquina. |
| `scripts/ecb/notificar-slack.mjs` | Avisa no #conteudo que um post foi gerado (título, legenda, slides) ou publicado. Mesmo padrão da notificação de contatos do site: bot token + `chat.postMessage`. |
| `scripts/render.mjs` | O render de sempre (Satori + resvg) → `output/<slug>/slide-N.png`. |
| `scripts/ecb/jpeg.mjs` | Converte os PNGs em JPEG — a API do Instagram só aceita JPEG. |
| `scripts/ecb/publicar-linkedin.mjs` | Publica o texto do LinkedIn (`posts/<slug>/linkedin.txt`) no perfil do Vitor; roda logo depois do Instagram. |
| `scripts/ecb/linkedin-token.mjs` | Gera o token do LinkedIn (login no navegador) e confere o vencimento; `ecb-linkedin-token.yml` avisa no Slack 10 dias antes. |
| `scripts/ecb/publicar-instagram.mjs` | Publica um carrossel pela Content Publishing API do Graph, lendo as imagens do `raw.githubusercontent.com` deste repo (por isso ele precisa continuar público). |
| `scripts/ecb/semana.mjs` | Encadeia coleta → briefs → render → JPEG. |
| `.github/workflows/ecb-automerge.yml` | Mescla sozinho os PRs `ecb/semana-*` que a rotina na nuvem abre (o app do Claude no GitHub não dá push direto na master). |
| `ecb/fila.json` | Posts prontos esperando publicação. |
| `ecb/historico.json` | Tudo que já foi gerado e publicado (evita repetir artigo). |

Slugs seguem `ecb-<segunda>-<assunto>`, ex. `ecb-2026-09-21-a-tela-que-voce-nao-controla`.

## Ativar

### 0. Geração pelo plano Max

**Rotina na nuvem** (ligada desde 28/09/2026):
https://claude.ai/code/routines/trig_01We3sA7uPD2a3s8o5Cr4oQ5 — confira que o
repo está acessível e ligue. **Antes, libere o domínio na rede do ambiente:** o
sandbox da rotina sai por um proxy com allowlist, e o primeiro *Run now*
(21/09/2026) parou com `403 ao baixar https://www.ecommercebrasil.com.br/`
("CONNECT tunnel failed, response 403"). Em https://claude.ai/code → ambiente
*Default* → rede, adicione `ecommercebrasil.com.br` e
`www.ecommercebrasil.com.br` (ou mude pra acesso total). Sem isso a rotina
não coleta nada e relata o erro, sem inventar artigos. Ela roda toda segunda 09:00 (São Paulo) e precisa
que `ecb/PROMPT.md`, `ecb/ESQUEMA.json` e o `gerar-briefs.mjs --from-json` já
estejam na master (commit e push). Pra testar sem
esperar, use *Run now* e acompanhe a sessão. O resultado é um PR `ecb/semana-<segunda>`
que o workflow `ecb-automerge.yml` mescla na master em seguida (o app do Claude no
GitHub precisa estar instalado no repo: github.com/apps/claude).

**Local** (alternativa ou reserva): rode `claude` uma vez no terminal e faça
`/login`; depois `bash scripts/ecb/semana-local.sh`. Pra agendar no Windows,
crie uma tarefa semanal (segunda 09:00) com a ação
`wsl.exe -u vitorrgg -- bash -lc "~/ecomplus-posts/scripts/ecb/semana-local.sh"`.
O log fica em `ecb/local.log`.

### 1. Segredos no GitHub (Settings → Secrets and variables → Actions)

| Secret | Pra quê |
|---|---|
| `IG_USER_ID` | ID da conta profissional do Instagram (não é o @). |
| `IG_ACCESS_TOKEN` | Token com permissão de publicar (ver abaixo). |
| `ANTHROPIC_API_KEY` | Só se quiser a geração pela API (workflow manual `ecb-semanal.yml`). Cobrada à parte do Max. |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `LINKEDIN_ACCESS_TOKEN` | Publicação no LinkedIn e aviso de vencimento do token (seção LinkedIn). |
| `SLACK_BOT_TOKEN` | Aviso no Slack quando um post é gerado ou publicado. O mesmo bot `xoxb-…` do site (`www.e-com.plus/functions/SLACK_SETUP.md`), com o escopo `files:write` adicionado (pra subir os slides como imagem) além de `chat:write`; convide o bot pro #conteudo. |

Variáveis opcionais (aba *Variables*):

| Variable | Padrão | Pra quê |
|---|---|---|
| `ECB_EXIGE_APROVACAO` | vazio (publica tudo) | `true` → só publica itens com `"aprovado": true` em `ecb/fila.json`. |
| `IG_GRAPH_HOST` | `graph.facebook.com` | `graph.instagram.com` se a conta usa "Instagram API with Instagram Login" (sem Página do Facebook). |
| `SLACK_CHANNEL_CONTEUDO` | vazio (sem aviso) | ID do canal #conteudo: `C031BR9HY2K`. |

Sem os `IG_*` o job de publicação falha. Os dois workflows podem ser disparados na mão em *Actions → Run workflow* (o de publicar tem a opção *dry run*).

### 2. Token do Instagram

Caminho recomendado (token que não expira):

1. A conta @ecomplus.io precisa ser **profissional** (Business ou Creator) e estar vinculada a uma Página do Facebook.
2. Em [developers.facebook.com](https://developers.facebook.com/) crie um app do tipo *Business* e adicione o produto **Instagram** (Graph API). O app pode ficar em modo de desenvolvimento: publicar funciona pra contas de quem tem papel no app (admin/dev/tester), sem App Review.
3. No [Meta Business Suite → Configurações → Usuários → Usuários do sistema](https://business.facebook.com/settings/system-users), crie um usuário do sistema, dê acesso à Página e à conta do Instagram, e gere um token com `instagram_basic`, `instagram_content_publish`, `pages_show_list` e `pages_read_engagement`. Tokens de usuário do sistema não expiram.
   - Alternativa rápida: token de usuário no Graph API Explorer trocado por long-lived — expira em 60 dias e precisa ser renovado.
4. Descobrir o `IG_USER_ID`: `GET /me/accounts` → id da Página → `GET /{page-id}?fields=instagram_business_account`.

**"Nenhuma permissão disponível — atribua uma função do app ao usuário do sistema"** na
hora de gerar o token (visto em 21/09/2026): o usuário do sistema ainda não tem o
app como ativo. Feche o diálogo e, no próprio usuário do sistema, clique em
*Atribuir ativos* → aba *Apps* → marque o app → *Controle total (Gerenciar app)*.
Se o app não aparecer nessa lista, ele não está no portfólio: em
developers.facebook.com → app → *Configurações → Básico*, vincule ao portfólio
empresarial (campo "Portfólio empresarial / Verificação"). E as permissões só
aparecem se o app as usa: em *Casos de uso* adicione o do Instagram com
publicação de conteúdo (ou, no modelo antigo, *Permissões e recursos* →
`instagram_basic`, `instagram_content_publish`, `pages_show_list`,
`pages_read_engagement`). Depois disso, *Gerar token* lista as permissões.

Limites da API que o script respeita: só JPEG, 2 a 10 imagens por carrossel, proporção 4:5 ok, no máximo 100 publicações por 24 h, legenda até 2.200 caracteres.

### 3. Primeira rodada

Com os segredos do Instagram no lugar e a fila já comitada, dispare *ECB — publicar no Instagram* com *dry run* marcado e confira URLs e legenda no log. Se estiver certo, rode sem dry run ou espere o próximo horário (seg/qua/sex 12:00). Depois rode a geração uma vez (*Run now* na rotina da nuvem, ou `semana-local.sh`) e confira `output/ecb-*/` e `posts/ecb-*/legenda.txt` no commit resultante.

## Post com data marcada (Natal, ano novo…)

Um item da fila pode ter `quando`, com data, hora e fuso:

```json
{ "slug": "natal-2026", "serie": "data", "titulo": "Feliz Natal", "quando": "2026-12-25T09:00:00-03:00", "aprovado": null }
```

Ele não sai antes desse horário nem ocupa a vez das análises. O `videos-relogio.yml`, que confere
as filas a cada 5 min, dispara o `ecb-publicar.yml` com o slug na hora certa; se o relógio falhar,
a próxima rodada agendada do `ecb-publicar.yml` publica. O brief é escrito à mão e pode usar
`ilustracao` (SVG em `templates/assets/ilustracoes/`) na `capa` e no `fechamento`, e `destaque`
(palavra ou número grande) na `capa`. Sem `linkedin.txt`, o post sai só no Instagram.

## Série do livro

Um post por semana (quinta 12:00) com um trecho do livro *Como escalar seu e-commerce*, do Vitor.
O texto do livro fica no repo **privado** `vitorrgg/meu-livro` e nunca entra neste, que é público.

| Arquivo | O que faz |
|---|---|
| `ecb/livro/pautas.json` | Banco de pautas: capítulo, seções do manuscrito, ângulo do post e alavanca (visitas, conversão, LTV ou base). Só referências, sem texto do livro. `liberada: false` = ainda não vai ao ar; hoje estão bloqueados os capítulos que são rascunho de IA, até passarem para a voz do autor. |
| `ecb/livro/config.json` | **`ativa`**: `false` pausa a série inteira (geração na segunda, publicação de quinta no @ecomplus.io e no @vitorrgg) até o livro ficar pronto; `true` volta. Também guarda título do livro, autor, onde está o manuscrito e a chamada que vai na legenda. **Quando o livro for publicado, preencha `link`**: os posts novos passam a usar `chamadaComLink`. |
| `ecb/livro/PROMPT.md` | O que muda na série em relação a `ecb/PROMPT.md`: o post é uma versão do trecho, números só da ficha de dados verificados, chapéu "do livro · …". |
| `scripts/ecb/livro.mjs` | Escolhe a próxima pauta (alternando alavanca e capítulo) e grava o trecho do manuscrito em `ecb/livro/rascunho/<segunda>.json`, que fica fora do git. `--listar` mostra o banco; `--pauta <id>` força uma. |
| `ecb/ROTINA.md` | O prompt da rotina na nuvem, com o passo do livro. A rotina precisa ter os dois repos. |

O manuscrito usado é o `Manuscrito/… manuscrito v<versão>.md` mais novo do repo do livro. Se uma
seção mudar de nome numa versão nova, `livro.mjs` avisa qual pauta ajustar. Na fila, cada item tem
`serie` (`ecb` ou `livro`), e o workflow de publicação escolhe a série pelo dia.

## LinkedIn

Cada post também tem uma versão só em texto, sem imagem, para o perfil pessoal do Vitor no
LinkedIn: `posts/<slug>/linkedin.txt`, em primeira pessoa (regras no fim de `ecb/PROMPT.md`). Ela
chega no #conteudo logo abaixo do aviso do post, e o `ecb-publicar.yml` publica no LinkedIn logo
depois de publicar o mesmo post no Instagram (`scripts/ecb/publicar-linkedin.mjs`). Se o LinkedIn
falhar, o Instagram não é afetado.

### Configurar (uma vez)

1. Em [developers.linkedin.com](https://developers.linkedin.com/) → *Create app*: nome, a página da
   e-com.plus no LinkedIn (é obrigatório associar a uma página) e o logo. Um admin da página
   confirma a associação.
2. Aba *Products*: adicione **Share on LinkedIn** e **Sign In with LinkedIn using OpenID Connect**.
   Os dois são liberados na hora, sem análise.
3. Aba *Auth*: em *Authorized redirect URLs*, adicione `http://localhost:8765/callback`. Copie o
   *Client ID* e o *Client Secret*.
4. No GitHub (*Settings → Secrets and variables → Actions*), crie os secrets `LINKEDIN_CLIENT_ID` e
   `LINKEDIN_CLIENT_SECRET` (o workflow usa os dois para perguntar ao LinkedIn quando o token vence).
5. Na máquina do Vitor (WSL), ponha os dois em `~/.config/ecb.env` e gere o token:
   ```bash
   set -a; . ~/.config/ecb.env; set +a
   node scripts/ecb/linkedin-token.mjs gerar --salvar   # precisa do gh logado (gh auth login)
   ```
   Abre o LinkedIn no navegador; depois de autorizar, o script grava no GitHub o secret
   `LINKEDIN_ACCESS_TOKEN` e as variables `LINKEDIN_AUTHOR` e `LINKEDIN_TOKEN_EXPIRA_EM`. Sem o
   `--salvar`, ele imprime os valores para você colar.

### Renovar (a cada 60 dias)

O token de membro vale 60 dias e o LinkedIn só libera renovação automática para parceiros
aprovados. O workflow `ecb-linkedin-token.yml` confere toda segunda e, com 10 dias ou menos (ou
vencido), manda no #conteudo os passos para renovar: é o mesmo comando do passo 5. Se um post
falhar por token vencido, também cai um aviso.

Para publicar no LinkedIn um post que já saiu no Instagram antes disso (como o de 05/10):
`LINKEDIN_ACCESS_TOKEN=… node scripts/ecb/publicar-linkedin.mjs --slug <slug>`.

## Aviso no Slack (#conteudo)

Toda vez que um post é gerado, cai uma mensagem no #conteudo com título e legenda,
seguida dos seis slides enviados como imagem (upload, não link), e logo abaixo outra com
o texto do LinkedIn; quando é
publicado, cai outra com o link. É o mesmo padrão da notificação de contatos do
site, com o escopo `files:write` a mais no bot.

- `notificar-slack.mjs` precisa de `SLACK_BOT_TOKEN` e `SLACK_CHANNEL_CONTEUDO`
  (ID do canal). Onde configurar: **local** em `~/.config/ecb.env` (formato
  `CHAVE=valor`, o `semana-local.sh` carrega sozinho); **GitHub Actions** como
  secret + variable; **rotina na nuvem** nas variáveis de ambiente do ambiente
  *Default* em https://claude.ai/code (o mesmo lugar da rede) — com elas a rotina
  roda o script e as imagens vão como arquivo.
- Sem token no ambiente da rotina na nuvem, ela cai no conector Slack da conta e
  manda só texto com os links das imagens no GitHub.
- Sem token no local/Actions o script só avisa e segue; a rotina nunca quebra
  por causa do Slack.

## Revisar antes de publicar

O primeiro post da semana sai três horas depois de gerado (segunda 09:00 → 12:00); os outros dois ficam na fila até quarta e sexta. Nesse intervalo:

- pra **vetar** um post: em `ecb/fila.json`, ponha `"aprovado": false` (ou apague a pasta em `posts/` e `output/` e remova da fila);
- pra **editar**: mude o `brief.md`/`legenda.txt`, rode `npm run render -- <slug>` e `npm run ecb:jpeg -- <slug>`, comite;
- pra exigir aprovação sempre: variável `ECB_EXIGE_APROVACAO=true` e marque `"aprovado": true` no que pode ir.

## Rodar local

```bash
bash scripts/ecb/semana-local.sh         # tudo, com commit e push (claude -p, plano Max)
npm run ecb:semana                       # só gerar + renderizar, sem git (claude -p)
npm run ecb:semana -- --limite 1
npm run ecb:semana -- --via api          # pela API (precisa de ANTHROPIC_API_KEY)
npm run ecb:semana -- --exemplo          # sem modelo, brief fixo, só pra testar o pipeline
npm run ecb:publicar -- --dry-run        # mostra o que iria pro Instagram
IG_USER_ID=... IG_ACCESS_TOKEN=... npm run ecb:publicar
```

O `claude -p` precisa do Claude Code logado nessa máquina (`claude` → `/login`).

A publicação de verdade só funciona com a fila comitada e enviada ao GitHub, porque a API do Instagram baixa as imagens da URL pública.

## Custos

- Geração pelo Claude Code (rotina na nuvem ou local): dentro da assinatura Max, consome uma fração pequena da cota semanal (3 análises).
- GitHub Actions: grátis em repo público.
- API do Instagram: grátis.
- Só a via `--via api` custa à parte (≈ US$ 0,20/semana em `claude-opus-5`).

## Cuidados

- **Originalidade**: o prompt trata o artigo só como pauta, proíbe reproduzir frases dele e pede análise própria; dados entram com o nome de quem fez o estudo (NIQ, Worldpanel…), nunca do veículo. Se quiser voltar a creditar o portal, é uma linha no `SISTEMA` de `gerar-briefs.mjs`.
- **Fonte das pautas**: a coleta depende do feed RSS do portal, e não do HTML das páginas. Até dez/2026 ela lia o bloco "Mais Lidos" da home, que sumiu no redesenho do site (as semanas de 21 e 28/12/2026 ficaram sem análises). O site novo não publica ranking de leitura: "Em destaque" e as seções por editoria seguem a data, e "Em alta" são indicadores. Se o feed falhar ou vier sem texto, `pautas.mjs` para com mensagem clara e nada é publicado errado.
- **Workflows agendados** em repo sem atividade por 60 dias são desativados pelo GitHub; os commits semanais do bot mantêm o repo ativo, mas vale conferir em *Actions* se algum mês passar em branco.
- **Login do Claude Code local**: o token OAuth da máquina expira de tempos em tempos; se `semana-local.sh` falhar com "Not logged in" ou "OAuth session expired", rode `claude` e `/login`. A rotina na nuvem não tem esse problema.
- **Capa repetida**: a trava de `capas.mjs` só enxerga os posts da rotina (histórico e fila). Post feito à mão fora dela só entra na conta se tiver `posts/<slug>/brief.md` e for registrado em `historico.json → publicados` com esse slug.
- **Curtidas ocultas**: a API de publicação do Instagram não tem opção para ocultar o número de curtidas, nem ao publicar nem depois. Só dá pelo app, em cada post: *⋯ → Ocultar número de curtidas*.
- **Token de 60 dias**: se usar token de usuário em vez de usuário do sistema, o job de publicar começa a falhar com erro 190 quando ele expirar.
