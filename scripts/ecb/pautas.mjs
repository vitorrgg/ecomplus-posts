// Coleta as pautas da semana no feed RSS do E-Commerce Brasil: as ~30 matérias mais
// recentes (uns 10 dias), já com data, autor e texto completo. Até dez/2026 a fonte era
// o bloco "Mais Lidos" da home, que o site tirou no redesenho. Não há ranking de leitura
// público no site novo, então quem escolhe as pautas é quem escreve os posts.
//
// São dois passos:
//   1. node scripts/ecb/pautas.mjs
//      Lista as candidatas (matérias do feed ainda não usadas) e os posts recentes. Grava:
//        ecb/rascunho/<segunda>.json  candidatas com o texto completo (fora do git)
//        ecb/semanas/<segunda>.json   `ranking` (o feed, sem texto) e `escolhidos` com uma
//                                     seleção automática, que é a reserva do passo 2
//   2. node scripts/ecb/pautas.mjs --escolher <url1>,<url2>,<url3> --temas "margem,checkout,redes sociais"
//      Troca `escolhidos` pelas pautas escolhidas, na ordem dada. Os temas têm de ser diferentes.
//
// Opções:
//   --limite 3        quantas pautas por semana
//   --forcar          refaz a coleta de uma semana que já tem arquivo
//   --stdout          imprime a coleta em JSON e não grava nada
//   --feed <arquivo>  lê o RSS de um arquivo, para testar sem rede
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, segundaDaSemana, lerJson, gravarJson, lerHistorico, args, decodeHtml } from './util.mjs';
import { capasLivres } from './capas.mjs';

const FEED = 'https://www.ecommercebrasil.com.br/feed';
const UA = 'Mozilla/5.0 (compatible; ecomplus-posts/1.0; +https://www.e-com.plus)';

// Temas usados só na seleção automática, para ela não repetir assunto. A ordem importa:
// vale o primeiro que casar com o título (e, se nenhum casar, com a descrição).
const TEMAS = [
  ['tributos', /tribut|imposto|cide|icms|fisca(l|is)\b/],
  ['segurança', /fraude|golpe|seguran[cç]a|antifraude/],
  ['margem e preço', /margem|lucro|precifica|quanto sobrou|comiss[aã]o|custo/],
  ['checkout e pagamento', /checkout|pagamento|\bpix\b|cart[aã]o|parcelamento/],
  ['frete e logística', /frete|entrega|log[ií]stica|estoque|transport/],
  ['redes sociais e creators', /tiktok|instagram|creator|influenciador|\bugc\b|live commerce/],
  ['marketplace', /marketplace|mercado livre|shopee|amazon/],
  ['atendimento', /atendimento|whatsapp|\bsac\b|chatbot/],
  ['recompra e fidelização', /recompra|fideliza|fidelidade|\bcrm\b|p[oó]s-venda|personaliza/],
  ['anúncios e tráfego', /m[ií]dia|an[uú]ncio|campanha|tr[aá]fego|\bads\b|\bseo\b|\bgeo\b|marketing/],
  ['indústria e b2b', /ind[uú]stria|\bb2b\b|\bd2c\b/],
  ['inteligência artificial', /\bias?\b|intelig[eê]ncia artificial|agentes?\b/],
  ['conversão', /convers[aã]o|jornada|carrinho/],
];

export function temaDe({ titulo, descricao = '' }) {
  for (const texto of [titulo.toLowerCase(), descricao.toLowerCase()]) {
    const achado = TEMAS.find(([, re]) => re.test(texto));
    if (achado) return achado[0];
  }
  return null;
}

async function baixarFeed() {
  const res = await fetch(FEED, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/xml' } });
  if (!res.ok) throw new Error(`${res.status} ao baixar ${FEED}`);
  return res.text();
}

function limparTexto(html) {
  return decodeHtml(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/[ \t]+/g, ' ')
      .trim(),
  );
}

// Conteúdo de <nome>…</nome> num item do RSS, com ou sem CDATA.
function campo(item, nome) {
  const m = item.match(new RegExp(`<${nome}(?:\\s[^>]*)?>([\\s\\S]*?)</${nome}>`));
  if (!m) return '';
  const cdata = m[1].match(/^\s*<!\[CDATA\[([\s\S]*)\]\]>\s*$/);
  return cdata ? cdata[1] : decodeHtml(m[1]);
}

function extrairTexto(html) {
  return [...html.matchAll(/<(p|h2|h3|li|tr)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)]
    .map(([, tag, x]) => limparTexto(tag === 'tr' ? x.replace(/<\/t[dh]>/g, ' | ') : x).replace(/[ |]+$/, ''))
    .filter(Boolean)
    .join('\n\n');
}

export function lerFeed(xml) {
  const itens = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item], i) => {
    const data = new Date(campo(item, 'pubDate'));
    return {
      posicao: i + 1,
      url: campo(item, 'link').trim(),
      titulo: limparTexto(campo(item, 'title')),
      descricao: limparTexto(campo(item, 'description')),
      autor: limparTexto(campo(item, 'dc:creator')) || null,
      publicadoEm: Number.isNaN(data.getTime()) ? null : data.toISOString(),
      texto: extrairTexto(campo(item, 'content:encoded')),
    };
  }).filter((it) => it.url && it.titulo);
  if (!itens.length) throw new Error(`Nenhuma matéria em ${FEED}: o feed mudou de formato?`);
  if (!itens.some((it) => it.texto)) throw new Error(`O feed ${FEED} veio sem o texto das matérias (content:encoded).`);
  return itens;
}

// Reserva para quando ninguém escolhe (semana.mjs, prompt antigo da rotina): as mais
// recentes com tema conhecido, sem repetir tema na semana nem os dos últimos posts.
export function selecionar(candidatas, { limite = 3, temasRecentes = [] } = {}) {
  const escolhidos = [];
  const temas = new Set();
  const passadas = [
    (c) => c.tema && !temas.has(c.tema) && !temasRecentes.includes(c.tema),
    (c) => c.tema && !temas.has(c.tema),
    () => true,
  ];
  for (const serve of passadas) {
    for (const c of candidatas) {
      if (escolhidos.length >= limite) return escolhidos;
      if (escolhidos.includes(c) || !serve(c)) continue;
      escolhidos.push(c);
      temas.add(c.tema);
    }
  }
  return escolhidos;
}

const semTexto = ({ texto, ...resto }) => resto;
const arquivos = (semana) => ({
  semana: join(root, 'ecb', 'semanas', `${semana}.json`),
  rascunho: join(root, 'ecb', 'rascunho', `${semana}.json`),
});

function escolher(opts, arq, limite) {
  const rascunho = lerJson(arq.rascunho, null);
  const coleta = lerJson(arq.semana, null);
  if (!rascunho || !coleta) throw new Error('Rode antes, sem --escolher, para coletar as candidatas da semana.');
  const lista = (v) => String(v === true ? '' : v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const urls = lista(opts.escolher);
  const temas = lista(opts.temas).map((t) => t.toLowerCase());
  if (!urls.length || urls.length > limite) throw new Error(`Escolha de 1 a ${limite} urls, separadas por vírgula.`);
  if (new Set(urls).size !== urls.length) throw new Error('Há url repetida em --escolher.');
  if (temas.length !== urls.length) throw new Error(`Informe um tema por url em --temas (${urls.length} urls, ${temas.length} temas).`);
  if (new Set(temas).size !== temas.length) throw new Error('As pautas da semana têm de ser de temas diferentes.');
  const usadas = new Set(lerHistorico().gerados.map((g) => g.fonte));
  coleta.escolhidos = urls.map((url, i) => {
    const c = rascunho.candidatas.find((x) => x.url === url);
    if (!c) throw new Error(`${url} não está entre as candidatas da semana.`);
    if (usadas.has(url)) throw new Error(`${url} já virou post.`);
    return { ...c, tema: temas[i] };
  });
  coleta.selecao = 'editorial';
  gravarJson(arq.semana, coleta);
  for (const e of coleta.escolhidos) console.log(`→ ${e.posicao} ${e.titulo} [${e.tema}]`);
  console.log(`✓ ${arq.semana}`);
}

export async function main() {
  const opts = args();
  const limite = Number(opts.limite ?? 3);
  const arq = arquivos(segundaDaSemana());
  if (opts.escolher) return escolher(opts, arq, limite);

  const itens = lerFeed(opts.feed ? readFileSync(opts.feed, 'utf8') : await baixarFeed());
  const historico = lerHistorico();
  const usadas = new Set([...historico.publicados, ...historico.gerados].map((x) => x.fonte));
  const recentes = historico.gerados.filter((g) => (g.serie ?? 'ecb') === 'ecb').slice(-9);
  const candidatas = itens
    .filter((it) => !usadas.has(it.url) && it.texto)
    .map((it) => ({ ...it, tema: temaDe(it) }));
  const escolhidos = selecionar(candidatas, { limite, temasRecentes: recentes.slice(-3).map(temaDe) });
  // capasLivres: fotos que ainda não foram capa nos últimos posts da grade (capas.mjs).
  const coleta = {
    coletadoEm: new Date().toISOString(), fonte: FEED, selecao: 'automatica',
    capasLivres: capasLivres(), ranking: itens.map(semTexto), escolhidos,
  };

  if (opts.stdout) {
    console.log(JSON.stringify(coleta, null, 2));
  } else {
    for (const a of Object.values(arq)) mkdirSync(join(a, '..'), { recursive: true });
    gravarJson(arq.rascunho, { coletadoEm: coleta.coletadoEm, candidatas });
    if (existsSync(arq.semana) && !opts.forcar) {
      // O rascunho não vai pro git e pode ter sumido; a coleta já comitada fica como está.
      console.log(`Já existe ${arq.semana}: use --forcar pra sobrescrever.`);
    } else {
      gravarJson(arq.semana, coleta);
      console.log(`✓ ${arq.semana}`);
    }
  }

  // A lista vai para stderr, para não sujar o --stdout.
  console.error(`\n${candidatas.length} candidatas (→ = seleção automática):`);
  for (const c of candidatas) {
    console.error(`${escolhidos.includes(c) ? '→' : ' '} ${String(c.posicao).padStart(2, '0')} ${c.titulo}${c.tema ? ` [${c.tema}]` : ''}`);
    console.error(`     ${c.descricao}\n     ${c.url}`);
  }
  console.error('\nPautas dos últimos posts (não repetir o assunto):');
  for (const g of recentes) console.error(`  ${g.semana} ${g.titulo}`);
  console.error(`\ncapas livres: ${coleta.capasLivres.join(', ')}`);
}

const ehMain = process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].split('/').pop());
if (ehMain) {
  try { await main(); } catch (e) { console.error(`✗ ${e.message}`); process.exit(1); }
}
