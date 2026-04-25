const DATA_GOV_BASE_URL = process.env.DATA_GOV_BASE_URL || 'https://api.data.gov.in/resource';
const DATA_GOV_API_KEY = process.env.DATA_GOV_API_KEY || '';
const DATA_GOV_RESOURCE_ID = process.env.DATA_GOV_RESOURCE_ID || '';
const REQUEST_TIMEOUT_MS = Number(process.env.DATA_GOV_TIMEOUT_MS || 12000);
const CACHE_TTL_MS = Number(process.env.DATA_GOV_CACHE_TTL_MS || 15 * 60 * 1000);

const commodityCache = new Map();

const buildCacheKey = ({ commodity, state, district, limit }) =>
  `${commodity || ''}|${state || ''}|${district || ''}|${limit || 30}`;

const getCachedValue = (key) => {
  const cached = commodityCache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    commodityCache.delete(key);
    return null;
  }
  return cached.value;
};

const setCachedValue = (key, value) => {
  commodityCache.set(key, {
    value,
    timestamp: Date.now()
  });
};

const buildMockRecords = ({ commodity, state, district, limit = 7 }) => {
  const today = new Date();
  const hash = `${commodity || ''}:${state || ''}:${district || ''}`
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const basePrice = 1500 + (hash % 2000);

  return Array.from({ length: Math.min(limit, 7) }, (_, index) => {
    const date = new Date(today);
    date.setDate(date.getDate() - (Math.min(limit, 7) - index - 1));
    const modalPrice = basePrice + Math.sin(index / 2) * 0.04 * basePrice;
    return {
      state: state || 'Andhra Pradesh',
      district: district || 'Hyderabad',
      market: district || 'Demo Market',
      commodity,
      variety: 'Common',
      arrival_date: date.toISOString().split('T')[0],
      min_price: Math.round(modalPrice * 0.95),
      max_price: Math.round(modalPrice * 1.05),
      modal_price: Math.round(modalPrice)
    };
  });
};

const normalizeRecord = (record) => ({
  state: record?.state || '',
  district: record?.district || '',
  market: record?.market || '',
  commodity: record?.commodity || '',
  variety: record?.variety || '',
  arrival_date: record?.arrival_date || record?.date || '',
  min_price: Number(record?.min_price ?? record?.minPrice ?? 0),
  max_price: Number(record?.max_price ?? record?.maxPrice ?? 0),
  modal_price: Number(record?.modal_price ?? record?.modalPrice ?? 0)
});

export class CommodityPriceApiService {
  static async getCommodityPriceData({
    commodity,
    state,
    district,
    limit = 30
  }) {
    const cacheKey = buildCacheKey({ commodity, state, district, limit });
    const cached = getCachedValue(cacheKey);

    if (!DATA_GOV_API_KEY || !DATA_GOV_RESOURCE_ID) {
      console.warn('Data.gov API key or resource id missing, using fallback commodity data');
      const fallback = {
        records: buildMockRecords({ commodity, state, district, limit }),
        latestModalPrice: null,
        source: 'fallback',
        warning: 'Data.gov credentials missing'
      };
      setCachedValue(cacheKey, fallback);
      return fallback;
    }

    const params = new URLSearchParams({
      'api-key': DATA_GOV_API_KEY,
      format: 'json',
      limit: String(limit)
    });

    if (commodity) params.set('filters[commodity]', commodity);
    if (state) params.set('filters[state]', state);
    if (district) params.set('filters[district]', district);

    const url = `${DATA_GOV_BASE_URL}/${DATA_GOV_RESOURCE_ID}?${params.toString()}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json'
        }
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`Data.gov request failed with status ${response.status}`);
      }

      const payload = await response.json();
      console.log('Data.gov response keys:', Object.keys(payload || {}));

      const records = Array.isArray(payload?.records)
        ? payload.records.map(normalizeRecord)
        : null;

      if (!records || records.length === 0) {
        console.warn('Unexpected API response shape detected: records missing or empty');
        const fallback = cached || {
          records: buildMockRecords({ commodity, state, district, limit }),
          latestModalPrice: null,
          source: cached ? 'cache' : 'fallback',
          warning: 'No records returned from Data.gov API'
        };
        if (!cached) {
          setCachedValue(cacheKey, fallback);
        }
        return fallback;
      }

      const latestModalPrice = Number(records[0]?.modal_price ?? null);
      const safeResult = {
        records,
        latestModalPrice: Number.isFinite(latestModalPrice) ? latestModalPrice : null,
        source: 'live'
      };
      setCachedValue(cacheKey, safeResult);
      return safeResult;
    } catch (error) {
      clearTimeout(timeout);
      console.warn('Data.gov API request failed, using cached or fallback data:', error.message);
      return (
        cached || {
          records: buildMockRecords({ commodity, state, district, limit }),
          latestModalPrice: null,
          source: cached ? 'cache' : 'fallback',
          warning: error.message
        }
      );
    }
  }

  static async getLatestCommodityPrice(params) {
    const result = await this.getCommodityPriceData(params);
    return result.latestModalPrice;
  }
}

export default CommodityPriceApiService;
