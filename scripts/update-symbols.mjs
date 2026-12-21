odczas pobierania symboli USA`);
  }
  const raw = await res.json();

  // Filtrujemy tylko zwykłe akcje (Common Stock) i ETF-y (ETP), żeby nie zaśmiecać listy warrantami/obligacjami
  const usSymbols = raw
    .filter((item) => {
      if (!item.symbol || !item.description) return false;
      if (item.symbol.includes('.')) return false; // pomijamy egzotyczne klasy
      return item.type === 'Common Stock' || item.type === 'ETP';
    })
    .map((item) => ({import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.FINNHUB_API_KEY;
if (!API_KEY) {
  console.error('Brak zmiennej FINNHUB_API_KEY!');
  process.exit(1);
}

// Stała lista głównych spółek i ETF-ów z GPW (Finnhub free nie zwraca pełnego rynku WSE)
const GPW_CORE = [
  { ticker: 'PKO', name: 'PKO Bank Polski S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'PEO', name: 'Bank Pekao S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'CDR', name: 'CD Projekt S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'PKN', name: 'Orlen S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'PZU', name: 'PZU S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'LPP', name: 'LPP S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'DNP', name: 'Dino Polska S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'ALE', name: 'Allegro.eu S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'KGH', name: 'KGHM Polska Miedź S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'SPL', name: 'Santander Bank Polska S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'MBK', name: 'mBank S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'ING', name: 'ING Bank Śląski S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'ALR', name: 'Alior Bank S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'CPS', name: 'Cyfrowy Polsat S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'OPL', name: 'Orange Polska S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'PGE', name: 'PGE Polska Grupa Energetyczna', market: 'GPW', type: 'Akcja' },
  { ticker: 'JSW', name: 'Jastrzębska Spółka Węglowa', market: 'GPW', type: 'Akcja' },
  { ticker: 'KRU', name: 'KRUK S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'BDX', name: 'Budimex S.A.', market: 'GPW', type: 'Akcja' },
  { ticker: 'ETFBM40TR', name: 'Beta ETF mWIG40TR', market: 'GPW', type: 'ETF' },
  { ticker: 'ETFBW20TR', name: 'Beta ETF WIG20TR', market: 'GPW', type: 'ETF' },
  { ticker: 'ETFBSPXPL', name: 'Beta ETF S&P 500 PLN', market: 'GPW', type: 'ETF' }
];

async function main() {
  console.log('Pobieranie listy symboli USA z Finnhub...');
  const url = `https://finnhub.io/api/v1/stock/symbol?exchange=US&token=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} p
      ticker: item.symbol,
      name: item.description,
      market: 'USA',
      type: item.type === 'ETP' ? 'ETF' : 'Akcja'
    }));

  const combined = [...GPW_CORE, ...usSymbols];
  const outPath = path.resolve('public/symbols.json');
  await fs.writeFile(outPath, JSON.stringify({ updatedAt: new Date().toISOString(), count: combined.length, symbols: combined }), 'utf8');
  console.log(`Zapisano ${combined.length} instrumentów do public/symbols.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
