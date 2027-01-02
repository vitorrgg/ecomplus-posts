// Nome antigo do coletor. O site tirou o bloco "Mais Lidos" da home em dez/2026 e a
// coleta passou a ler o feed RSS (pautas.mjs). Este atalho existe para o prompt antigo
// da rotina na nuvem continuar funcionando: ele usa a seleção automática de pautas.
import { main } from './pautas.mjs';

await main();
