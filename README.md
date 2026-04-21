# Crypto Market — Projeto de Consumo de API com JavaScript

Projeto desenvolvido como parte do conteúdo prático da Digital Innovation One. O objetivo foi aprender a consumir uma API pública de criptomoedas e exibir as informações em uma página web responsiva.

---

## Sobre o projeto

Construí uma aplicação web que busca dados em tempo real das 20 principais criptomoedas por capitalização de mercado. A página exibe preço atual, variação nas últimas 24 horas e market cap de cada moeda, com atualização automática a cada 60 segundos.

Optei por usar a API da CoinGecko no lugar da CoinMarketCap original porque ela é completamente gratuita, não exige cadastro ou chave de autenticação, e funciona direto no browser sem problemas de CORS.

---

## Tecnologias utilizadas

- HTML5 e CSS3
- JavaScript puro (sem frameworks)
- Bootstrap 4 para o layout responsivo
- CoinGecko API (gratuita, sem autenticação)

---

## Funcionalidades implementadas

**Busca em tempo real**
Implementei um campo de busca que filtra as moedas exibidas pelo nome ou símbolo enquanto o usuário digita, sem nenhuma requisição adicional à API.

**Seletor de moeda**
Adicionei um seletor que permite alternar entre USD, BRL e EUR. Ao trocar a moeda, a aplicação refaz a requisição à API com o novo parâmetro e re-renderiza todos os cards.

**Ordenação clicável**
Criei botões para ordenar as moedas por Market Cap, Preço ou Variação 24h. Clicar no mesmo botão duas vezes inverte a ordem (descendente/ascendente).

**Auto-refresh com barra de progresso**
A página atualiza os dados automaticamente a cada 60 segundos. Implementei uma barra de progresso no topo que vai diminuindo visualmente para indicar quando a próxima atualização vai acontecer. O horário da última atualização bem-sucedida é exibido no canto superior direito.

**Skeleton loading**
No lugar de um spinner simples, implementei um skeleton loading: placeholders animados com efeito shimmer que ocupam o espaço dos cards enquanto os dados estão sendo carregados. Isso melhora a percepção de velocidade da aplicação.

**Tratamento de erro**
Adicionei tratamento para falhas na requisição. Se a API retornar um erro ou a conexão falhar, uma mensagem de erro é exibida ao usuário em vez de quebrar silenciosamente.

---

## Estrutura de arquivos

```
api-criptomoedas/
├── index.html   — estrutura da página e estilos
├── app.js       — toda a lógica JavaScript
├── coin.jpg     — imagem de fallback original do projeto
└── README.md
```

Separei o JavaScript em um arquivo `app.js` independente, seguindo a boa prática de não misturar lógica com marcação HTML.

---

## Conceitos de JavaScript aplicados

**async/await**
Refatorei as chamadas à API para usar `async/await` no lugar de `.then()` encadeado. O código ficou mais legível e mais próximo de como é escrito em aplicações profissionais.

```js
async function fetchCoins() {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Status " + response.status);
  const data = await response.json();
}
```

**Estado centralizado**
Toda a lógica da aplicação gira em torno de um objeto `state` que guarda os dados das moedas, a moeda selecionada, o termo de busca, a ordenação ativa e os timers de atualização.

```js
const state = {
  coins: [],
  currency: "usd",
  search: "",
  sortBy: "market_cap",
  sortDir: "desc",
};
```

**Formatação com Intl.NumberFormat**
Usei a API nativa `Intl.NumberFormat` para formatar preços corretamente para cada moeda, incluindo o número de casas decimais adequado para moedas de valor muito baixo.

**Template literals**
Usei template literals para montar o HTML de cada card dinamicamente a partir dos dados retornados pela API.

**setInterval para o auto-refresh**
A atualização automática e a barra de progresso são controladas por dois intervalos: um que refaz a requisição a cada 60 segundos e outro que atualiza a barra a cada segundo.

---

## Como executar

Nenhuma instalação necessária. Basta abrir o arquivo `index.html` diretamente no browser.

Como a CoinGecko API não exige autenticação e aceita requisições de qualquer origem, a aplicação funciona abrindo o arquivo localmente, sem precisar de um servidor web.

---

## API utilizada

**CoinGecko API v3**

Endpoint principal:

```
GET https://api.coingecko.com/api/v3/coins/markets
  ?vs_currency=usd
  &order=market_cap_desc
  &per_page=20
  &page=1
  &sparkline=false
```

A resposta retorna um array com objetos contendo `name`, `symbol`, `image`, `current_price`, `market_cap` e `price_change_percentage_24h`, entre outros campos.

Documentacao oficial: https://www.coingecko.com/en/api/documentation
"# API-de-Criptomoeda"  
