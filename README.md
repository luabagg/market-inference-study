# market-inference-study

Protótipo de pitch para STC 1079 (Técnicas de Amostragem, UFSM). A **Fração** é uma empresa fictícia que descreve as listas de compras do Cestinha e oferece cenários exploratórios de expansão entre cidades. Resultados usa toda a base do app; Expansão projeta comportamento sob hipóteses explícitas, sem prometer vendas ou representatividade da população.

```bash
pnpm install
pnpm data:cestinha # gera os arquivos uma vez, antes de iniciar o app
pnpm dev          # http://localhost:3000
pnpm test         # gabarito das apostilas + propriedades do simulador
```

| Rota | O que tem |
| --- | --- |
| `/` | Landing page: estatísticas de toda a base do app e apresentação do cenário de expansão. |
| `/precos` | Proposta comercial: acompanhamento por assinatura, estudo de expansão por projeto e próximos passos. Valores ainda em validação, sem contratação ou pagamento. |
| `/app` | Redireciona para o mapa de clientes, a primeira tela da demonstração. |
| `/app/resultados` | Estatísticas de marcas, seleção de várias cidades por checkboxes, perfil dos clientes por idade, escolaridade e zona e ranking das cinco cidades com mais famílias na categoria. |
| `/app/expansao` | “Onde expandir”: referência consolidada de todas as cidades atendidas e comparação por zona ou perfis simulados. O destino selecionado apresenta uma proposta de pesquisa amostral local, ainda não realizada. |
| `/app/mapa` | Entrada da demonstração: localização dos clientes por categoria e acesso à triagem de cidades. O mapa não distingue regiões intermediárias. |
| `/app/metodos` | Resumo em três passos: resultados, triagem de cidades e pesquisa local proposta. Detalhes técnicos ficam recolhidos em um link separado. |
| `/fontes` | Fontes dos dados públicos e aviso sobre os dados simulados. Vem de `src/world/sources.ts`. |
| `/avancado` | Metodologia de expansão: cálculo na origem, projeção censitária, proposta de pesquisa local e limitações. A checagem exploratória em cidades atendidas fica recolhida. |
| `/estudo-cestinha` | Estudo dos usuários do Cestinha, separado do produto: AAS, estratificada, sistemática, HT, comparação de métodos, viés de cobertura e laboratório livre. |

O laboratório em `/estudo-cestinha` usa `src/sampling/study-plan.ts`: `STUDY` configura o exemplo estratificado e `ANALYSIS` controla as comparações. O painel comercial e a metodologia de expansão não dependem desse sorteio.

As rotas de `/app`, `/avancado`, `/estudo-cestinha` e `/fontes` ficam no grupo `src/app/(workspace)/`. O layout compartilhado mantém o menu lateral durante a navegação, sem alterar os endereços públicos.

## Resultados e expansão

- `src/lib/consumption.ts` calcula a proporção de domicílios que listaram cada marca no trimestre. Cada domicílio conta uma vez, independentemente da quantidade de listas. Recortes com menos de 10 domicílios não têm percentuais publicados.
- `src/lib/dashboard-data.ts` agrega os usuários por município e zona durante a geração. `src/lib/analysis.ts` carrega o painel pronto do arquivo.
- Resultados usa os domicílios do app nas regiões atendidas pela empresa. O Cestinha continua tendo usuários no RS inteiro; o gerador só oferece Reserva e Clássico dentro da área configurada da Serra Azul.
- `src/lib/city-results.ts` combina percentuais pelo número de domicílios de cada cidade e ordena o ranking pela quantidade de famílias na categoria. Se faltar um percentual publicado de uma cidade com usuários, a taxa combinada também não é publicada.
- A base do Cestinha é uma amostra por conveniência: entra quem baixou e usa o app, sem sorteio. As taxas descrevem os usuários, não os moradores, e não têm margem de erro.
- `src/lib/expansion-profiles.ts` consolida todos os domicílios do app nas cidades atendidas, incluindo cidades com pouca procura. Cada taxa divide ocorrências por domicílios do grupo, sem média simples de percentuais municipais. O limiar de publicação é aplicado depois da consolidação.
- `src/lib/expansion.ts` soma `taxa consolidada do grupo × domicílios do grupo no destino`. A taxa final divide esse total pelo número de domicílios do destino.
- Perfis: zona (padrão) e zona × renda. Apenas os totais por zona são censitários. Zona × renda usa a composição da população sintética inteira do destino, incluindo não usuários, calibrada dentro de cada zona aos totais do Censo e arredondada pelos maiores restos. Não usamos listas do destino. Bairro não entra como grupo de comparação: os bairros de um destino não existem nas cidades de referência, então não há taxa para transferir.
- O ranking de expansão aplica esse cálculo às cidades ainda não atendidas pela empresa, sem usar o consumo observado dos destinos. “Mais famílias” ordena pelo total projetado; “Maior proporção” ordena pela taxa projetada. Cidades sem cobertura não recebem posição. O ranking de Resultados descreve apenas a atuação atual.
- O MVP usa o Cestinha para sugerir onde pesquisar, não para comprovar demanda. Após escolher um destino, apresenta uma proposta de pesquisa amostral que inclua também não usuários do app. Cadastro, precisão, tamanho da amostra, questionário e tratamento da não resposta precisam ser definidos antes da coleta. O plano inicial é estratificação por zona urbana e rural, com alocação proporcional e sorteio dentro dos grupos; nenhuma pesquisa no destino foi executada.
- `verifyExpansion` permanece disponível para checagens exploratórias com dados observados de cidades atendidas, explicadas em `/avancado`. A comparação usa a composição urbana e rural dos usuários do destino, não a composição censitária. Essa checagem não substitui a pesquisa local proposta.
- Fora da área de atuação, zero registros da marca significa falta de oferta, não falta de interesse. Não usamos esse zero para validar a projeção de uma marca da empresa.
- A expansão supõe comportamento igual dentro dos grupos entre cidades e entre usuários e não usuários. Se um grupo povoado do destino não tiver taxa publicável na referência, o cenário é bloqueado. Sem composição sintética em uma zona povoada, o modo demográfico também é bloqueado. Não usamos o comportamento dos não usuários para preencher taxas ausentes.
- A base de domicílios é a do Censo 2022, sem atualização populacional. A composição por renda é simulada, não uma distribuição oficial nem evidência de maior precisão. Uma futura checagem de cidade atendida deve excluí-la da referência. O cenário não controla preços, concorrência ou distribuição e estima domicílios que listariam a marca, não unidades vendidas ou faturamento.

## Posicionamento frente a concorrentes reais

Pesquisa rápida feita em nov/2026, só para orientar o pitch:

- **Kantar Worldpanel:** painel fixo de domicílios que registram compras com leitura de código de barras. A própria Kantar anunciou expansão de 11,3 mil para 26,3 mil lares até 2026 ([kantar.com](https://www.kantar.com/brazil/campaigns/wp/2024/kantar-se-expande)).
- **Scanntech:** dados de venda capturados no caixa (ticket do PDV) de supermercados conectados ([Exame](https://exame.com/exame-in/a-startup-de-30-anos-que-esta-transformando-o-uso-de-dados-no-varejo)).
- **Horus (Neogrid):** leitura de notas fiscais de compras no varejo ([Startupi](https://startupi.com.br/neogrid-investe-r-7-milhoes-em-startup-de-inteligencia-de-mercado-com-foco-em-dados/)).

Todos medem a compra feita. A Fração mede a intenção, antes da compra. A base do Cestinha é um cadastro de quem instalou o app, não um painel desenhado para representar todos os moradores. O painel descreve esse cadastro; a expansão apresenta uma hipótese de transferência entre cidades. O laboratório acadêmico demonstra amostragem e viés de cobertura separadamente.

## Unidades da pesquisa (Parte I, §1.2)

- **Unidade de referência:** o lar (a compra é da casa).
- **Unidade de amostragem:** a conta no app Cestinha, chamada de "consumidor" no código.
- **Unidade informante:** quem monta a lista.

O "ticket médio do consumidor" é a média, entre consumidores, do valor médio que cada um planeja por lista. Ele é maior que o ticket médio por lista, porque quem faz compra do mês cria menos listas, e listas maiores.

## Onde fica a estatística

Toda a teoria de amostragem está em `src/statistics/`, sem React e sem conhecer consumidores.

```
src/statistics/
  types.ts         contrato SamplingEngine (AAS, AES, AS, HT), na notação das apostilas
  reference.ts     implementação pronta, com a seção da apostila em cada fórmula
  student.ts       o mesmo contrato com stubs, para você escrever
  index.ts         escolhe qual motor o app usa
  engine.test.ts   exemplos resolvidos das Partes I a IV como gabarito
```

A base simulada (municípios e setores do IBGE, mercados, produtos e o gerador de cadastros e listas) fica toda em `src/world/`. Para trabalhar nas contas não é preciso abrir essa pasta.

O resto do app só monta entradas e lê saídas. `src/sampling/` recebe o motor como parâmetro (injeção simples, sem container):

- `simulation.ts`: transforma a base em `Nh`, valores `y` e índices; pede ao motor sorteio, alocação e estimativa; compara com o parâmetro real.
- `study.ts`: exemplo acadêmico estratificado, configurado em `src/sampling/study-plan.ts`, reaproveitado para todas as variáveis do exercício.
- `methods.ts`: compara AAS, AES (proporcional, Neyman, igual) e sistemática com o mesmo n. A recomendação minimiza a razão média de erro quadrático em relação à AAS, sem impor um vencedor. Na sistemática com corte de registros, o erro inclui o viés do corte; a variância empírica das repetições não inclui esse termo.
- `coverage.ts`: exercício de viés de cobertura. O peso 1/π do HT corrige chances do sorteio, não a adesão ao app. O ajuste por células região × porte ilustra uma tentativa de correção e seus limites; não é o cálculo do serviço de expansão.
- `variables.ts`: o que se mede em um consumidor (y) e como formar estratos.

### Usar o seu motor

```bash
MOTOR=aluno pnpm test               # roda o gabarito contra src/statistics/student.ts
NEXT_PUBLIC_MOTOR=aluno pnpm dev    # app inteiro usando o seu motor
```

Com o motor do aluno, o laboratório de amostragem para na primeira função ainda não implementada. A homepage, Resultados e Expansão não precisam desse motor. Os testes de `engine.test.ts` vêm dos exemplos resolvidos das apostilas.

## Dados

A demo cobre só o **Rio Grande do Sul** (497 municípios), para cada cidade ter consumidores suficientes no mapa. A landing continua com o mapa do Brasil, que é a visão da empresa.

### Gerar e carregar os arquivos

O período da análise é definido em `src/world/period.ts`: `ANALYSIS_PERIOD.inicio` é a data inicial (`AAAA-MM-DD`) e `ANALYSIS_PERIOD.dias` é a duração, incluindo o primeiro dia. A configuração atual cobre 01/08/2026 a 29/10/2026 (90 dias). As datas das listas e os rótulos das telas usam essa configuração; os cálculos mensais consideram meses de 30 dias.

Após alterar o período, execute `pnpm data:cestinha` novamente e reinicie o servidor. Em produção, refaça também o build.

Execute `pnpm data:cestinha` para rodar `scripts/build-cestinha.ts`. O script usa a semente e os comportamentos de `src/world/population.ts` e grava:

| Arquivo | Conteúdo |
| --- | --- |
| `data/generated/cestinha.json.gz` | Cadastros e todas as listas em colunas numéricas, incluindo os domicílios fora do app usados no exercício de viés. |
| `public/data/population.json.gz` | Base consolidada dos domicílios; carregada inteira somente no laboratório acadêmico. |
| `data/generated/dashboard.json` | Estatísticas e perfis já calculados para Resultados e Expansão. |
| `data/generated/landing.json` | Números já calculados para a homepage. |
| `public/data/maps/<categoria>.json.gz` | Coordenadas, município e quantidade de listas dos clientes daquela categoria. O mapa baixa apenas a categoria selecionada. |
| `public/data/app-examples.json.gz` | Exemplos de cadastros e listas exibidos no laboratório, sem baixar a tabela bruta completa. |
| `public/data/company.json.gz` | Nome do cenário ativo e regiões intermediárias do IBGE atendidas pela empresa. |

O app não executa o gerador nem a consolidação. Os leitores do servidor ficam em `src/world/population-data.ts` e `src/lib/generated-data.ts`. O navegador carrega arquivos estáticos com `src/lib/load-generated.ts`, que descomprime gzip e reutiliza os downloads.

Os arquivos gerados são locais e estão no `.gitignore`. Gere-os também no ambiente de deploy antes de `pnpm build`. Se mudar o gerador ou os dados públicos, execute `pnpm data:cestinha` novamente e reinicie o servidor; em produção, refaça o build. Arquivos ausentes geram uma mensagem com o comando, sem geração automática durante a navegação.

### Cenários por região do IBGE

`--regioes` recebe códigos de regiões **intermediárias**, separados por vírgula. `--cenario` nomeia os arquivos da apresentação:

```bash
pnpm data:cestinha --cenario serra --regioes 4307
pnpm data:cestinha --cenario porto-alegre --regioes 4301 --arquivar
pnpm data:cestinha --cenario sul-serra --regioes 4302,4307 --arquivar
```

| Código | Região intermediária |
| --- | --- |
| 4301 | Porto Alegre |
| 4302 | Pelotas |
| 4303 | Santa Maria |
| 4304 | Uruguaiana |
| 4305 | Ijuí |
| 4306 | Passo Fundo |
| 4307 | Caxias do Sul |
| 4308 | Santa Cruz do Sul - Lajeado |

O padrão é `serra`, com atuação na região de Caxias do Sul. Cada execução guarda a base bruta em `data/generated/scenarios/<cenario>/cestinha.json.gz`, os agregados na mesma pasta e os arquivos públicos em `public/data/scenarios/<cenario>/`. Sem `--arquivar`, também atualiza os arquivos ativos; com essa opção, só salva o cenário para comparação.

Os cenários mantêm a mesma semente, cadastros, datas e lojas. A região muda a disponibilidade das marcas da Serra Azul, não quem são os usuários do Cestinha. O arquivo bruto registra `scenario` e `companyRegions`.

Para trocar os arquivos ativos sem gerar novamente:

```bash
pnpm data:scenario porto-alegre
pnpm data:scenario serra
```

Após trocar, reinicie o servidor e recarregue a página. No build de produção, gere novamente as páginas. A interface mostra a região e o nome do cenário ativo.

| Camada | Origem | Arquivo |
| --- | --- | --- |
| Municípios do RS, região geográfica intermediária, centroide | IBGE (malha municipal e localidades) | `src/world/ibge/municipalities.json` |
| População 2022 | Censo, SIDRA tabela 4709 | idem |
| PIB per capita 2023 | PIB dos Municípios, SIDRA tabela 5938 | idem |
| Valor adicionado por atividade 2021 (agropecuária, indústria, serviços, administração pública) | PIB dos Municípios, SIDRA tabela 5938 (2022 e 2023 ainda sem abertura) | idem |
| População urbana e rural 2022 | Censo, SIDRA tabela 9923 | idem |
| Malha do RS para o mapa | IBGE, TopoJSON qualidade máxima | `public/geo/rs-municipios.topo.json` |
| 25.228 setores censitários com domicílios: um ponto dentro do setor, domicílios ocupados e situação urbana/rural | Censo 2022, agregados por setores (malha com atributos) | `src/world/ibge/tracts.json` |
| Grade de pontos do Brasil (landing) | IBGE, malha nacional e Censo | `src/world/ibge/brazil-dots.json` |
| 3.371 mercados do RS (posição, nome, tipo) | © OpenStreetMap contributors, ODbL, via Overpass | `src/world/osm/stores.json` |
| Cadastros e listas do app | sintético, semente fixa | `data/generated/cestinha.json.gz`, gerado por `pnpm data:cestinha` |

A lista completa, com links, está em `/fontes` (`src/world/sources.ts`). `pnpm data:ibge` baixa os dados do RS de novo; `pnpm data:dots` refaz a grade do Brasil; `pnpm data:stores` baixa os mercados do OpenStreetMap; `pnpm data:tracts` baixa a malha de setores do Censo (55 MB, guardada em `.cache/`, fora do git) e resume em `tracts.json`.

Os mercados são lojas reais: 188 atacarejos (tag `shop=wholesale` ou nome de rede de atacarejo, como Atacadão e Stok Center), 2.131 supermercados e 1.052 mercadinhos e lojas de conveniência. A atividade das listas ligada a elas é sintética, então a demo mostra resultados por tipo de loja e nunca por rede; o nome só aparece como rótulo no mapa e nos exemplos de listas.

### Quem é quem

- **RS (população):** 100 mil domicílios sintéticos, um modelo em escala do estado distribuído pelos municípios conforme o Censo. Só serve para medir o viés de cobertura.
- **Dados do app:** os cerca de 60 mil domicílios que usam o Cestinha e as cerca de 390 mil listas deles no trimestre (1º de agosto a 29 de outubro de 2026). Cada lista tem dia, valor, o mercado onde vai ser comprada e, para cada categoria acompanhada, a linha listada (Reserva, Clássico ou outra marca) e a quantidade.
- **Cadastro (marco amostral):** uma linha por usuário, montada a partir das listas por `src/world/generator/consolidation.ts`. Não é o RS: o app tem mais gente de Porto Alegre, das cidades ricas e jovem.
- **Amostra do laboratório:** os consumidores sorteados pelo plano acadêmico. Cada um tem π e w = 1/π. Os resultados comerciais usam todos os usuários.
- **Listas:** observações. A unidade amostral é o consumidor, não a lista.
- **Cliente B2B:** a Serra Azul Alimentos, fictícia, com uma linha premium (Reserva) e uma de preço acessível (Clássico) em cada categoria (`src/world/products.ts`).

### Como os dados do app são gerados (`src/world/generator/`)

O gerador é o segundo "motor" do projeto: separado do resto, para dar para apresentar como a base foi feita.

```ts
const { cadastros, listas } = new PopulationGenerator({ semente: 20_260_901, tamanho: 100_000 })
  .addBehavior(ruralFamily)
  .addBehavior(youngCapitalHousehold)
  // ...
  .generate();
const consumers = consolidateConsumers(cadastros, listas);
```

Um comportamento (`src/world/generator/types.ts`) é um tipo de consumidor com:

- `peso(contexto)`: chance relativa de aparecer, dado município, zona urbana/rural, renda da cidade e peso da agropecuária;
- uma função por atributo, chamadas nesta ordem: `moradores`, `salario`, `escolaridade`, `idade`, `frequencia`, `tamanhoDaCompra`. Cada uma recebe um objeto de sorteio (`logNormal`, `poisson`, `categorica`...) e os atributos já sorteados, então o valor da compra pode depender do tamanho da família, por exemplo;
- `tiposDeLoja(contexto, pessoa)`: peso de atacarejo, supermercado e mercadinho como destino de cada lista;
- `afinidadePremium` e `afinidadePopular`: desvio na chance de preferir cada linha da Serra Azul;
- `afinidadeComApp`: desvio na chance de usar o app. É a parte do viés de cobertura que o Censo não enxerga.

Para cada domicílio, o gerador sorteia, em ordem:

1. Município do RS, com chance proporcional à população do Censo.
2. Setor censitário do município, com chance proporcional aos domicílios ocupados do Censo 2022. O setor dá o endereço e a zona (12,0% dos domicílios do RS estão em setores rurais).
3. Comportamento, com chance proporcional a `peso(contexto)` de cada comportamento registrado. O contexto traz dados do IBGE: porte, zona, PIB per capita da cidade e o peso da agropecuária no PIB dela. A família rural, por exemplo, pesa `2 + 8 × agro` na zona rural.
4. Os atributos do cadastro, chamando as funções do comportamento. A faixa de renda (alta 25%, média 35%, baixa 40%) sai dos quantis da renda no RS inteiro.
5. Se usa o app: logística de 0,45 + porte (capital +0,8; 100 mil+ +0,4; menores −0,3) + 0,3 × renda da cidade + `afinidadeComApp`. Dá cerca de 60% dos domicílios.
6. A marca de sempre em cada categoria (afinidade do comportamento + efeito da renda + bônus da capital).
7. As listas do trimestre: uma a cada 7, 14 ou 30 dias conforme o hábito, com variação e 12% de idas puladas. Cada lista vai para um tipo de mercado sorteado por `tiposDeLoja` e, dentro do tipo, para a loja mais próxima do setor da pessoa. Cada categoria entra com uma chance que cresce com o tamanho da lista; a marca é a de sempre em 80% das vezes; a quantidade cresce com o número de moradores. O valor é o resto da compra (`tamanhoDaCompra`) mais os itens acompanhados, a preço de tabela.
8. O endereço: um ponto ao redor do centro do setor sorteado, sem sair dele.

`consolidateConsumers` faz o papel do time de dados: ticket = média do valor das listas; gasto por mês = total do trimestre / 3; hábito observado pela quantidade de listas (até 4 = compra do mês, até 8 = quinzenal, acima = semanal); "listou Café Reserva" = alguma lista do trimestre teve o item; "planejou lista para atacarejo" = alguma lista apontou para um atacarejo; mercado principal = a loja que mais aparece nas listas. A apresentação mostra, para um usuário, as listas e a linha que sai delas. Quem não usa o app também ganha listas: elas definem o valor real do RS.

## Hipóteses e limites

- Os estimadores, variâncias e ICs seguem as apostilas: z = 1,645 / 1,96 / 2,576, correção finita, proporção na AAS com (N−n)/(N−1) · p̂(1−p̂)/(n−1).
- Na AES, cada estrato precisa de mₕ ≥ 2 para calcular s²ₕ. A alocação garante isso e arredonda pelos maiores restos.
- Neyman usa Sₕ calculado na base inteira. Num estudo real viria de uma onda anterior ou de um piloto.
- No painel comercial, o filtro de cidades usa todos os usuários do grupo, sem pesos amostrais. O perfil dos clientes mostra idade, escolaridade e zona. A restrição de tamanho dos grupos é de publicação, não de cálculo de variância.
- Na sistemática, a lista de consumidores é ordenada de norte a sul. Se N não é múltiplo de n, as últimas N − nk unidades ficam fora para valer N = nk, como na apostila.
- O hábito observado pode diferir do hábito do comportamento: quem compra por mês mas fez 5 listas no trimestre aparece como quinzenal. É o mesmo erro de medida que um app real teria.
- Lista é intenção de compra, não compra realizada. Estratificação e pesos corrigem a composição dentro do cadastro, não a cobertura; o ajuste pelo Censo corrige só a parte que vem de onde as pessoas moram.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind 4, d3-geo e topojson-client para o mapa em canvas, Recharts no histograma do laboratório, Vitest nos testes. Não há banco de dados: o script gera os arquivos, o servidor lê os agregados e os mapas carregam snapshots estáticos por categoria.
