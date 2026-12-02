# Vídeos: Reels e Shorts automáticos

A fila de vídeos orgânicos. Cada vídeo sai como **Reel no Instagram** (@ecomplus.io e/ou @vitorrgg) e **Short no YouTube** (canal da e-com.plus e/ou canal pessoal) no horário marcado, e o aviso cai no #conteudo do Slack ([credenciais do YouTube](#youtube)). É separada da rotina de carrosséis (`ecb/`).

## Como pôr um vídeo na fila

1. Crie a pasta `videos/<slug>/`, com o slug em minúsculas e hífens (ex.: `ia-seletor-de-quantidade`). Dentro dela:
   - `video.mp4`: 9:16, H.264 e AAC, até 90 s. O que sai do montador de anúncios (`video-treatment/anuncios/.../saida/`) já serve.
   - `legenda.txt`: a legenda do Reel, que também vira a descrição do Short.
   - `titulo-youtube.txt` (opcional): o título do Short, até 100 caracteres. Sem ele, vale a primeira linha da legenda. O `#shorts` entra sozinho.
   - `capa.jpg` (opcional): a capa do Reel.
2. Acrescente o item em `videos/fila.json`:

   ```json
   {
     "pendentes": [
       {
         "slug": "ia-seletor-de-quantidade",
         "quando": "2026-10-09T12:00:00-03:00",
         "destinos": ["instagram"]
       }
     ]
   }
   ```

   - `quando` é opcional: sem ele, sai na próxima hora cheia.
   - `destinos` também é opcional: sem ele, vai para `instagram` (@ecomplus.io) e `youtube`. O `peladalendaria` publica o Reel no @peladalendaria. O `vitorrgg` publica o Reel no seu Instagram pessoal e o `youtube-vitorrgg`, o Short no seu canal pessoal do YouTube; para os dois, um `legenda-vitorrgg.txt` na pasta troca a legenda (em primeira pessoa), e sem ele vale a `legenda.txt`.
   - Com `"aprovado": false`, o item fica parado.
3. Faça o commit e o push na `master`. O workflow `videos-publicar.yml` publica um vídeo por vez. Quem o dispara na hora certa é o `videos-relogio.yml`, que confere a fila a cada 5 min (o cron de hora em hora do próprio `videos-publicar` atrasa até ~8 h no GitHub e fica só de reserva).

Para testar sem publicar: Actions → *Vídeos — publicar Reels e Shorts* → *Run workflow*, com *dry run* marcado. Pelo terminal:

```bash
node scripts/videos/publicar.mjs --slug <slug> --dry-run
```

## Link da bio (e-com.plus/ig)

A página https://www.e-com.plus/ig é o link da bio do @ecomplus.io. Ela lê `videos/historico.json`
direto deste repo e lista os Reels publicados no `instagram`, o mais novo primeiro, cada um com a
capa e o link da página que o vídeo mostra (com UTM `utm_medium=bio&utm_content=<slug>`). Não
precisa de deploy do site a cada publicação. Para um vídeo aparecer lá, o item da fila leva:

```json
{
  "slug": "motion-segmentos-pet",
  "titulo": "A ração acaba todo mês",
  "resumo": "Pet shop: demo do tema Focinho",
  "pagina": "/segmentos/pet"
}
```

Os campos passam para o histórico quando o Reel sai. Sem `titulo` e `pagina`, o vídeo não entra na lista.

## Vídeos em motion (anúncios em versão orgânica)

As pastas `motion-*` são os anúncios em motion de `~/video-treatment/anuncios/motion`, na versão do
Reel: sem o "Toca em Saiba mais" da narração e com "link na bio" no selo e no cartão final. Elas saem
do `reels_instagram.py` de lá, que também escreve a legenda, escolhe a capa e põe o item na fila (uma
terça por semana, ao meio-dia).

**Itens travados (`"aprovado": false`):**
- **Demos de seis temas:** as páginas estão quebradas.
- **VTEX:** depende da aprovação das menções.
- **Afiliados:** a página promete "só na primeira compra" e autoindicação por e-mail, e o app não faz nem uma coisa nem outra.

**Os 5 de 17/10:** trocar-de-plataforma, afiliados, devs, corp e why.
- **Na fila:** entram entre os segmentos travados do fim, de 24/02 a 28/04/2027.
- **Áudio:** narração (ElevenLabs, 17/10) e música, como os outros.
- **Páginas:** precisam estar no ar antes da data de cada Reel.

A música de cada Reel é uma faixa da Biblioteca de Áudio do YouTube (`TRILHA` no `reels_instagram.py`).
- **Faixas:** são 11, cada uma usada até três vezes, com 7 semanas ou mais entre um uso e outro.
- **IA:** fica com a "High Beams" do anúncio.
- **Crédito:** se a faixa pedir crédito (Creative Commons), ele precisa estar na `legenda.txt`.

## Cortes da consultoria (ou qualquer pasta de vídeos)

Para trazer uma pasta inteira de uma vez, no WSL, dentro do clone deste repo:

```bash
cd ~/ecomplus-posts && git checkout master && git pull
node scripts/videos/importar.mjs ~/<pasta>/saida/cortes --prefixo consultoria \
  --ocultar <nome-do-cliente> --dia ter --hora 18:00 --inicio 2026-10-13
```

Cada `.mp4` vira `videos/consultoria-NN-<nome>/video.mp4` e entra na fila, um por semana no dia e
hora pedidos, sem colidir com outros vídeos dos mesmos destinos. Sem `--destinos`, vai para o
@vitorrgg e para o seu canal pessoal do YouTube (`vitorrgg,youtube-vitorrgg`). Se houver transcrição com o
mesmo nome (`.srt`, `.vtt` ou `.txt`), ela vem junto como `transcricao.*`, para a legenda ser
escrita a partir dela. O repo é público: o `--ocultar` tira do slug (e da URL) o nome de quem
pediu para não aparecer e trava o corte cuja transcrição cita esse nome. Sem `legenda.txt`, o item entra com `"aprovado": false` e só publica
depois que a legenda existir e esse campo sair. Vídeo acima de 95 MB é recusado (limite do
GitHub), com o comando do `ffmpeg` para reduzir.

## O que acontece com cada item

- **Deu certo em todos os destinos:** o item sai da fila e vai para `videos/historico.json`, com os links.
- **Deu certo só num destino:** o item fica na fila com o destino que já saiu marcado em `feito`, e a próxima rodada tenta só o que falta. O erro fica em `ultimoErro`.
- **Destino sem credencial:** fica pendente no item, sem travar a fila. Os próximos vídeos seguem saindo, e o destino que faltou sai quando a credencial chegar.

## Credenciais

O Instagram usa os segredos da rotina de carrosséis (`IG_USER_ID` e `IG_ACCESS_TOKEN`) e, no
@vitorrgg, `IG_VITORRGG_USER_ID` e `IG_VITORRGG_ACCESS_TOKEN`.

### @peladalendaria

Destino `peladalendaria` na fila: publica o Reel no @peladalendaria com a `legenda.txt` da pasta. Não avisa no #conteudo do Slack (`SEM_SLACK` no `publicar.mjs`): é perfil pessoal.
Como o @vitorrgg, entra pelo **login do Instagram** no app *ecomplus-posts* (ID 1712440173840170),
sem Página do Facebook. Para ligar a conta, uma vez:

1. No app do Instagram, o @peladalendaria precisa ser conta **profissional** (Criador de conteúdo ou
   Empresa): Configurações → Tipo de conta e ferramentas.
2. developers.facebook.com → app *ecomplus-posts* → Funções do app → Testadores do Instagram →
   adicionar `peladalendaria`. No Instagram do @peladalendaria: Configurações → Apps e sites →
   Convites de testador → aceitar.
3. Casos de uso → API do Instagram com login do Instagram → Gerar token de acesso → entrar como
   @peladalendaria (permissões `instagram_business_basic` e `instagram_business_content_publish`).
4. Grave no repo: secrets `IG_PELADALENDARIA_ACCESS_TOKEN` (o token) e `IG_PELADALENDARIA_USER_ID`
   (o `user_id` que `node scripts/instagram/token.mjs verificar --conta peladalendaria` mostra), e a
   variable `IG_PELADALENDARIA_TOKEN_GERADO_EM` com a data (AAAA-MM-DD). Com a variable, o
   `ig-token.yml` passa a renovar esse token toda segunda, como faz com o do @vitorrgg.

Enquanto o token não existe, os itens do @peladalendaria ficam pendentes sem travar a fila. Quando
ele chegar, os que já passaram do horário saem um por rodada (de hora em hora), em ordem.

Os cortes do bate-papo de sorteio do campeonato saem de `~/video-treatment/work/pelada`
(`render_pelada.py`, recorte seguindo quem fala); as pastas `pelada-*` e os itens da fila são
gerados pelo `fila_pelada.py` de lá.

### YouTube

Upload público pela API funciona sem a auditoria do projeto: em 13/10/2026 um Short subiu público
no canal pessoal pelo cliente OAuth "automacao-anuncios" do projeto `ecomplus-site`. São dois
destinos, com o mesmo cliente OAuth e um refresh token por canal:

| Destino | Canal | Segredo do refresh token | Descrição do Short |
|---|---|---|---|
| `youtube-vitorrgg` | Vitor Rocha (@vitorrochagoncalves), pessoal | `YT_VITORRGG_REFRESH_TOKEN` | `legenda-vitorrgg.txt` (ou `legenda.txt`) |
| `youtube` | e-com plus (@e-comclub5705) | `YT_REFRESH_TOKEN` | `legenda.txt` |

Os dois usam também os segredos `YT_CLIENT_ID` e `YT_CLIENT_SECRET` (o cliente OAuth) e a variável
`YT_PRIVACIDADE` (`public`; sem ela, o vídeo sobe como `private`). Destino sem refresh token fica
pendente no item, sem travar a fila.

Os tokens são gerados no WSL, fora deste repo, com o `scripts/youtube_upload_test.py` de
`~/youtube-video` (`--canal pessoal --verificar` ou `--canal ecomclub --verificar`, escolhendo o
canal na tela do Google). Também há um token do canal da e-com.plus gerado em 08/10/2026 pelo
montador de anúncios, em `~/.config/google/token-youtube.json`. O app OAuth precisa estar **Em produção** no Google Cloud (Google Auth
Platform → Público-alvo): em modo de teste, o refresh token expira em 7 dias e o envio para.
