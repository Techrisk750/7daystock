import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.FINNHUB_API_KEY;
if (!API_KEY) {
  console.error('Brak zmiennej FINNHUB_API_KEY! Dodaj ją w GitHub Secrets.');
  process.exit(1);
}

// Mały sleep, żeby nie przekroczyć limitu 60 req/min na darmowym planie Finnhub
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Pobiera aktualną cenę (quote) z Finnhub
async function fetchQuote(symbol) {
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} dla ${symbol}`);
  }
  const data = await res.json();
  // c = current price, dp = percent change
  if (!data || typeof data.c !== 'number' || data.c === 0) {
    return null;
  }
  return {
    price: data.c,
    changePct: Number(data.dp ?? 0)
  };
}

function formatPriceUSD(val) {
  return `$${val.toFixed(2).replace('.', ',')}`;
}

function formatChangePct(val) {
  const sign = val >= 0 ? '+' : '';
  return `${sign}${val.toFixed(2).replace('.', ',')}%`;
}

async function main() {
  const dataPath = path.resolve('public/data.json');
  const raw = await fs.readFile(dataPath, 'utf8');
  const data = JSON.parse(raw);

  // Aktualizacja kart na stronie głównej (editorialAssets)
  for (const asset of data.editorialAssets || []) {
    // Finnhub free najlepiej obsługuje tickery USA / ETF (np. MSFT, VOO, NVDA, TSLA, AAPL)
    if (asset.category === 'Akcje USA' || (asset.category === 'ETF' && !asset.ticker.startsWith('ETFB'))) {
      try {
        const quote = await fetchQuote(asset.ticker);
        if (quote) {
          asset.price = formatPriceUSD(quote.price);
          asset.weekChange = formatChangePct(quote.changePct);
          console.log(`Zaktualizowano ${asset.ticker}: ${asset.price} (${asset.weekChange})`);
        }
        await sleep(300);
      } catch (err) {
        console.warn(`Pominięto ${asset.ticker}:`, err.message);
      }
    }
  }

  // Aktualizacja bazy "Analiza dla Tomeczka" (analyzerAssets)
  for (const asset of data.analyzerAssets || []) {
    if (asset.market === 'USA') {
      try {
        const quote = await fetchQuote(asset.ticker);
        if (quote) {
          asset.price = formatPriceUSD(quote.price);
          asset.weekChange = formatChangePct(quote.changePct);
          asset.positive = quote.changePct >= 0;
          // Dopisujemy najnowszą cenę na koniec wykresu 7D
          if (Array.isArray(asset.sparkline) && asset.sparkline.length > 0) {
            asset.sparkline = [...asset.sparkline.slice(1), Number(quote.price.toFixed(2))];
          }
          console.log(`Zaktualizowano analizę ${asset.ticker}: ${asset.price}`);
        }
        await sleep(300);
      } catch (err) {
        console.warn(`Pominięto analizę ${asset.ticker}:`, err.message);
      }
    }
  }

  data.updatedAt = new Date().toISOString();
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf8');
  console.log('Gotowe! Zapisano świeże dane do public/data.json');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
