// Estado da aplicação
const state = {
  coins: [],
  currency: "usd",
  search: "",
  sortBy: "market_cap",
  sortDir: "desc",
  refreshInterval: 60, // segundos
  refreshTimer: null,
  countdownTimer: null,
};

const CURRENCY_SYMBOL = { usd: "$", brl: "R$", eur: "€" };

// --- Formatação ---

function formatPrice(value, currency) {
  const symbol = CURRENCY_SYMBOL[currency];
  if (value >= 1) {
    return symbol + new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  }
  return symbol + new Intl.NumberFormat("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 6 }).format(value);
}

function formatMarketCap(value, currency) {
  const symbol = CURRENCY_SYMBOL[currency];
  if (value >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9)  return `${symbol}${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6)  return `${symbol}${(value / 1e6).toFixed(2)}M`;
  return formatPrice(value, currency);
}

// --- Skeleton loading ---

function showSkeleton() {
  const grid = document.getElementById("coins");
  grid.innerHTML = Array(10).fill(`
    <div class="col-12 col-sm-6 col-lg-4 mb-4">
      <div class="skeleton-card">
        <div class="d-flex align-items-center mb-3">
          <div class="skeleton-line mr-2" style="width:36px;height:36px;border-radius:50%;flex-shrink:0;"></div>
          <div style="flex:1;">
            <div class="skeleton-line" style="width:60%;height:14px;"></div>
            <div class="skeleton-line" style="width:35%;height:10px;"></div>
          </div>
        </div>
        <div class="skeleton-line" style="width:50%;height:20px;"></div>
        <div class="skeleton-line" style="width:40%;height:14px;"></div>
        <div class="skeleton-line" style="width:70%;height:12px;"></div>
      </div>
    </div>
  `).join("");
}

// --- Card HTML ---

function createCard(coin, rank) {
  const change = coin.price_change_percentage_24h;
  const changeClass = change >= 0 ? "positive" : "negative";
  const arrow = change >= 0 ? "▲" : "▼";

  return `
    <div class="col-12 col-sm-6 col-lg-4 mb-4">
      <div class="card h-100 p-3">
        <div class="d-flex align-items-center mb-3">
          <span class="badge-rank mr-2">#${rank}</span>
          <img src="${coin.image}" alt="${coin.name}" width="36" height="36" class="mr-2" />
          <div>
            <div class="coin-name">${coin.name}</div>
            <div class="coin-symbol">${coin.symbol}</div>
          </div>
        </div>
        <div class="coin-price mb-1">${formatPrice(coin.current_price, state.currency)}</div>
        <div class="mb-2 ${changeClass}" style="font-size:0.9rem;">
          ${arrow} ${Math.abs(change).toFixed(2)}% <small>(24h)</small>
        </div>
        <div class="market-cap">Market Cap: ${formatMarketCap(coin.market_cap, state.currency)}</div>
      </div>
    </div>
  `;
}

// --- Renderização filtrada e ordenada ---

function render() {
  const grid = document.getElementById("coins");
  const emptyMsg = document.getElementById("empty-msg");
  const errorMsg = document.getElementById("error-msg");

  errorMsg.style.display = "none";

  // Filtra por busca
  let filtered = state.coins.filter(c =>
    c.name.toLowerCase().includes(state.search.toLowerCase()) ||
    c.symbol.toLowerCase().includes(state.search.toLowerCase())
  );

  // Ordena
  const sortFns = {
    market_cap: (a, b) => b.market_cap - a.market_cap,
    price:      (a, b) => b.current_price - a.current_price,
    change:     (a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h,
  };
  filtered.sort(sortFns[state.sortBy]);
  if (state.sortDir === "asc") filtered.reverse();

  if (filtered.length === 0) {
    grid.innerHTML = "";
    document.getElementById("search-term").textContent = state.search;
    emptyMsg.style.display = "block";
    return;
  }

  emptyMsg.style.display = "none";
  grid.innerHTML = filtered.map((coin, i) => createCard(coin, i + 1)).join("");
}

// --- Busca na API ---

async function fetchCoins() {
  const errorMsg = document.getElementById("error-msg");

  try {
    const url =
      `https://api.coingecko.com/api/v3/coins/markets` +
      `?vs_currency=${state.currency}` +
      `&order=market_cap_desc` +
      `&per_page=20` +
      `&page=1` +
      `&sparkline=false`;

    const response = await fetch(url);

    if (!response.ok) throw new Error("Status " + response.status);

    state.coins = await response.json();
    errorMsg.style.display = "none";

    const now = new Date();
    document.getElementById("last-update").textContent =
      "Atualizado às " + now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

    render();
  } catch (err) {
    errorMsg.style.display = "block";
    console.error("Erro na requisição:", err.message);
  }
}

// --- Auto-refresh com barra de progresso ---

function startRefreshCycle() {
  clearInterval(state.refreshTimer);
  clearInterval(state.countdownTimer);

  const bar = document.getElementById("refresh-bar");
  let elapsed = 0;
  const total = state.refreshInterval;

  bar.style.transition = "none";
  bar.style.width = "100%";

  state.countdownTimer = setInterval(() => {
    elapsed++;
    const pct = ((total - elapsed) / total) * 100;
    bar.style.transition = "width 1s linear";
    bar.style.width = pct + "%";

    if (elapsed >= total) {
      elapsed = 0;
      bar.style.transition = "none";
      bar.style.width = "100%";
      fetchCoins();
    }
  }, 1000);
}

// --- Event listeners ---

document.getElementById("search").addEventListener("input", (e) => {
  state.search = e.target.value;
  render();
});

document.getElementById("currency").addEventListener("change", async (e) => {
  state.currency = e.target.value;
  showSkeleton();
  await fetchCoins();
  startRefreshCycle();
});

document.querySelectorAll(".btn-sort").forEach((btn) => {
  btn.addEventListener("click", () => {
    const newSort = btn.dataset.sort;

    // Mesmo botão: inverte a direção
    if (state.sortBy === newSort) {
      state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
    } else {
      state.sortBy = newSort;
      state.sortDir = "desc";
    }

    document.querySelectorAll(".btn-sort").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    render();
  });
});

document.getElementById("btn-refresh").addEventListener("click", async () => {
  showSkeleton();
  await fetchCoins();
  startRefreshCycle();
});

// --- Inicialização ---

(async () => {
  showSkeleton();
  await fetchCoins();
  startRefreshCycle();
})();
