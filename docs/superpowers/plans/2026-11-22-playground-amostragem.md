# Playground de amostragem: plano de refatoração

**Objetivo:** concentrar o estudo em um único experimento interativo, deixando explícitos a pergunta, a unidade sorteada e o significado dos resultados.

**Arquitetura:** `SamplingLab` será o único dono da configuração, do sorteio e das repetições exibidos na experiência principal. `Presentation` carregará a base e apresentará esse playground, seguido de material complementar recolhível. O motor estatístico e os dados gerados serão preservados.

**Tecnologias:** Next.js 16.4.5, React 19, TypeScript, Vitest e componentes existentes.

**Especificação:** pedido nesta conversa: reduzir repetição entre estatísticas e playground e explicar a variável estudada e as médias.

## Restrições

- Implementação autorizada pelo usuário nesta conversa após a apresentação do plano.
- Não alterar dados reais ou simulados para favorecer um método.
- Não apresentar a base do app como representativa de todos os moradores.
- Não confundir o exercício com a pesquisa local de expansão, ainda não realizada.
- Não criar outro motor, outro simulador ou novas dependências.
- Consultar a documentação local de Next.js antes de implementar.

## Diagnóstico confirmado no código

- `presentation.tsx` apresenta primeiro Café Reserva e vários experimentos separados; o laboratório aparece no final.
- `lab.tsx` abre com `ticket`, alocação igual, 600 domicílios e estratos por região.
- `STUDY` usa 1.500 domicílios, alocação proporcional e região × renda.
- `MethodSection`, `HorvitzThompson`, `Comparison` e `SamplingLab` mostram experimentos e resultados distintos na mesma página.
- O layout tem oito atalhos técnicos e um título que se repete na página.
- `ticket` é o valor médio das listas de cada cadastro; o parâmetro é a média desses valores entre os domicílios do app. Não é a média de todas as listas juntas.

## Experiência proposta

### 1. Uma pergunta inicial

Abrir com: **“Qual proporção dos domicílios do Cestinha listou Café Reserva no período analisado?”**

- População do exercício: domicílios simulados que usam o Cestinha no RS.
- Unidade sorteada: um cadastro domiciliar, não uma lista nem cada morador.
- Variável: listou Café Reserva ao menos uma vez no período; sim = 1, não = 0.
- Resultado: proporção estimada desses domicílios.
- Exemplo didático, identificado como fictício: 24 respostas “sim” em 100 sorteados equivalem a 24% na amostra. Explicar que, com chances desiguais, os pesos entram na estimativa.

### 2. Um único plano e um único sorteio

Controles principais: pergunta, método e tamanho da amostra. Começar com AAS, Café Reserva e `STUDY.sampleSize`.

Ao escolher estratificada, mostrar agrupamento e alocação, inicialmente região × renda e proporcional. Manter Neyman e alocação igual como opções avançadas. Explicar que Neyman usa dispersões conhecidas na simulação, que exigiriam informação prévia ou piloto em pesquisa real.

Confiança começa em 95%; alteração fica em opções avançadas. Manter a sistemática disponível, com a limitação do corte de registros acessível junto ao método.

### 3. Um resultado explicado

Apresentar a pergunta junto ao valor: **“Proporção estimada que listou Café Reserva: X%”**.

Mostrar apenas:

- estimativa e margem em pontos percentuais;
- intervalo de confiança;
- valor conhecido na base simulada, claramente identificado;
- diferença entre estimativa e valor conhecido.

Não chamar uma proporção de “média” na apresentação principal. Explicar a codificação 0/1 no aprofundamento.

Para ticket, usar **“Valor médio planejado por lista, por domicílio”**. Explicar a ordem: calcular a média das listas de cada domicílio e depois estimar a média entre domicílios. Não confundir com gasto mensal ou compra realizada.

### 4. Repetições como segunda etapa

Separar “Sortear nova amostra” de “Repetir 500 sorteios”.

Explicar antes do gráfico: **“Cada ponto representa a estimativa de uma amostra diferente, com o mesmo plano.”**

Usar o título “Média das 500 estimativas” apenas nessa etapa. Não confundir esse número com a média dos valores individuais.

A comparação com AAS deve usar a mesma variável, tamanho e confiança do plano atual. Não recomendar universalmente um método pela média de perguntas diferentes.

### 5. Aprofundamento sem repetir experimentos

Manter recolhíveis:

- Como funciona o método selecionado.
- Pesos e Horvitz–Thompson, calculados sobre a mesma amostra.
- Tabela dos estratos, com nomes por extenso antes dos símbolos.
- Erro padrão, CV, variâncias e comparação quantitativa com AAS.
- Planejamento do tamanho da amostra com piloto.
- Origem dos dados e viés de cobertura.

Mapa permanece, mas depois da pergunta e dos resultados. Fundo começa neutro; renda, agricultura e mercados ficam em opções do mapa.

## Sequência de implementação

### Etapa 1: esclarecer pergunta e variável

**Arquivos:** `src/sampling/variables.ts`, `src/components/advanced/lab.tsx`.

- [x] Acrescentar descrições de variável, unidade e interpretação junto ao catálogo existente, sem duplicar regras no componente.
- [x] Começar com Café Reserva e AAS; usar `STUDY.sampleSize` e `STUDY.confidence`.
- [x] Mostrar população, unidade sorteada e pergunta antes dos controles.
- [x] Testar a correspondência entre variável, codificação, unidade e formato apresentado.

**Entrega verificável:** o usuário identifica o que cada registro mede antes de sortear.

### Etapa 2: reorganizar resultado e controles

**Arquivos:** `src/components/advanced/lab.tsx`, `src/components/advanced/repetition-chart.tsx`.

- [x] Apresentar estimativa contextualizada antes do mapa.
- [x] Separar resultados de uma amostra e resultados das repetições.
- [x] Recolher pesos, tabela técnica, precisão e opções cartográficas.
- [x] Explicar IC sem atribuir probabilidade ao parâmetro depois de calculado o intervalo.
- [x] Remover a mensagem fixa “1 em 20” para intervalos configurados com 90% ou 99%; não prometer cobertura nominal quando o desenho não a garante.
- [x] Testar troca entre proporção e valor monetário e invalidação das repetições quando o plano muda.

**Entrega verificável:** todas as medidas visíveis se referem à pergunta e ao plano atuais.

### Etapa 3: concentrar a página no playground

**Arquivos:** `src/components/advanced/presentation.tsx`, `src/app/(workspace)/estudo-cestinha/layout.tsx`, `src/app/(workspace)/estudo-cestinha/page.tsx`, `src/components/app/shell.tsx`.

- [x] Manter apenas um título e uma explicação curta de escopo.
- [x] Colocar o laboratório no início; reduzir oito atalhos para Playground, Comparação e Limites.
- [x] Retirar os sorteios independentes por método e o exemplo separado de Horvitz–Thompson.
- [x] Levar explicações úteis para os recolhíveis do playground; manter as fontes.
- [x] Auditar referências antes de excluir `method-section.tsx` ou funções sem uso.
- [x] Manter dados comparativos precomputados enquanto houver consumidores; remover apenas produção comprovadamente sem uso.
- [x] Testar que a página contém um único experimento principal e mantém a ressalva sobre não usuários.

**Entrega verificável:** não é necessário alternar entre experimentos diferentes para entender uma estimativa.

### Etapa 4: verificar comportamento e compreensão

- [x] Executar `pnpm test`, `pnpm lint`, `pnpm exec tsc --noEmit` e `pnpm build`.
- [x] Verificar em navegador, em desktop e celular: pergunta → método → sorteio → resultado → repetições.
- [x] Confirmar abertura de recolhível por teclado e associação dos controles a seus rótulos.
- [x] Validar AAS, estratificada e sistemática em navegador, mantendo visíveis suas limitações.
- [ ] Pedir a alguém que identifique: quem foi sorteado, o que foi medido, o que X% significa e a quem a conclusão se aplica.

## Critério de conclusão

Uma pessoa entende a primeira estimativa sem conhecer π, Horvitz–Thompson, EPA ou CV. Os detalhes continuam disponíveis, mas não são pré-requisito para usar o playground.

## Verificação realizada

- 101 testes passaram; lint, TypeScript e build passaram.
- Chrome headless: novo sorteio, 500 repetições, referência AAS, ticket, alocação igual, Neyman, confiança de 90% e 99%, invalidação das repetições e ressalva da sistemática.
- Conferidos screenshots em 1440 px e 390 px, ausência de rolagem horizontal em mobile e abertura de opções pelo teclado.
- Nenhuma exceção de execução foi registrada no navegador durante o percurso.
- A avaliação de compreensão com outra pessoa continua pendente.
