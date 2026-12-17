# Novidades do painel (dezembro de 2026)

Fontes: https://community.e-com.plus/t/novidades-no-painel-relatorios-na-tela-inicial-aba-novidades-novo-chat-de-suporte-e-mais/7661
e o CHANGELOG do painel (1.0.0-beta.126, novo design system, temas e permissões por usuário).
Escrito à mão, fora da rotina semanal.

Prints: painel na versão 1.0.0-beta.126 rodando local, com uma loja fictícia (pedidos, clientes
e valores gerados para a captura). Os prints do post da comunidade não foram usados porque
mostram o faturamento real de uma loja, pedaços de nome e e-mail de clientes e o visual antigo.
O print do slide 2 é uma montagem: o mesmo relatório capturado nos três temas, em faixas.

## Slide 1
```yaml
tipo: capa-vitrine
chapeu: novidades de dezembro
titulo: |-
  o painel da
  sua loja está
  de cara nova
enderecos:
  - app.e-com.plus
imagem: painel-mobile.jpg
imagemSecundaria: painel-desktop.jpg
```

## Slide 2
```yaml
tipo: print
titulo: Escolha o tema do painel
paragrafos:
  - 'O painel ganhou o visual do nosso site e três temas: claro, cinza e preto. No automático, ele acompanha o tema do seu computador ou celular.'
prints:
  - painel-temas.png
altura: 800
moldura: false
nota: O mesmo relatório nos três temas, com dados de exemplo
tema: claro
```

## Slide 3
```yaml
tipo: print
titulo: Comece o dia pelos números
paragrafos:
  - Assim que você entra no painel, vê quanto a loja vendeu hoje, quanto já foi pago e se o ritmo atual alcança a meta do mês.
prints:
  - painel-hoje.png
nota: Tela com dados de exemplo
tema: escuro
```

## Slide 4
```yaml
tipo: print
titulo: Entenda o que mudou
paragrafos:
  - Você escolhe o período e o painel compara com o anterior, mostrando o que subiu e o que caiu.
prints:
  - painel-grafico.png
  - painel-mudou.png
altura: 900
nota: Tela com dados de exemplo
tema: claro
```

## Slide 5
```yaml
tipo: print
titulo: Saiba de onde vêm os pedidos
paragrafos:
  - O mapa mostra quanto cada estado compra, o que ajuda a decidir onde anunciar mais. A tela inicial tem nove relatórios como esse, de cupons a produtos mais vendidos.
prints:
  - painel-estados.png
altura: 860
nota: Tela com dados de exemplo
tema: escuro
```

## Slide 6
```yaml
tipo: print
titulo: Escolha a hora da campanha
paragrafos:
  - O relatório de dias e horários de pico mostra quando os seus clientes mais compram. Com isso você programa o e-mail e o anúncio para a hora certa.
prints:
  - painel-pico.png
altura: 820
fundo: '#29292d'
nota: Tela no tema cinza, com dados de exemplo
tema: claro
```

## Slide 7
```yaml
tipo: print
titulo: Chame de volta quem já comprou
paragrafos:
  - O novo relatório Recompra lista os clientes que pararam de comprar. Dali mesmo você chama cada um pelo WhatsApp ou por e-mail, com uma mensagem pronta que dá para editar.
prints:
  - painel-reativar.png
altura: 820
nota: Tela com dados e nomes de exemplo
tema: escuro
```

## Slide 8
```yaml
tipo: print
titulo: Acompanhe o que há de novo
paragrafos:
  - Clique na sua foto, no canto do painel, e abra a aba Novidades. Uma bolinha avisa quando chega algo que você ainda não viu.
prints:
  - painel-novidades.png
altura: 840
moldura: false
tema: claro
```

## Slide 9
```yaml
tipo: lista
titulo: Também ficou mais prático
itens:
  - Ao criar um usuário, você escolhe o que ele pode ver e mudar em cada área do painel
  - O CEP preenche rua, bairro, cidade e estado no cadastro de clientes e nos pedidos
  - A etiqueta dos Correios mostra o serviço do frete, como PAC ou SEDEX
  - O chat de suporte é novo e traz tutoriais e busca na comunidade sem sair do painel
  - Quem já está na versão nova da plataforma entra pelo login normal, sem link especial
tema: escuro
```

## Slide 10
```yaml
tipo: fechamento
paragrafos:
  - O serviço do frete na etiqueta dos Correios foi sugestão de uma loja na nossa comunidade, então conte para nós o que falta no seu painel.
  - Esta semana, entre em app.e-com.plus, escolha o seu tema, defina a meta do mês e favorite o relatório que você acompanha todo dia. Ele abre sozinho, no topo da lista.
tema: claro
```
