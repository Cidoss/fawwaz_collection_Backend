// output model diperlakukan kayak input dari luar: semua field dicek ulang,
// yang gak sesuai dibuang atau diganti nilai fallback

export const MAX_FINDER_ITEMS = 4;
export const MAX_REASON_LENGTH = 200;
const MIN_REASON_LENGTH = 15;

export interface CatalogEntry {
  id: string;
  name: string;
  motif: string;
  group: string;
}

export interface NormalizedItem {
  productId: string;
  reason: string;
}

export interface RecommendationResult {
  items: NormalizedItem[];
  /** AI = dari model, FALLBACK = model gak ngasih hasil yang valid */
  source: 'AI' | 'FALLBACK';
}

export interface FinderProfile {
  heightCm: number | null;
  weightKg: number | null;
  occasion: string | null;
  impression: string | null;
  color: string | null;
}

export interface FinderResult {
  profile: FinderProfile;
  items: NormalizedItem[];
}

/** parse JSON dari model, kalau gagal hasilnya null (bukan error) */
export function safeParseJson(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== 'string') return null;
  // kadang model bungkus pakai ```json ... ```
  const text = raw
    .replace(/^\s*```(?:json)?/i, '')
    .replace(/```\s*$/, '')
    .trim();
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** teks satu baris tanpa karakter kontrol, dipotong sesuai batas */
export function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value
    // sengaja: buang karakter kontrol & tanda < > dari output model
    // oxlint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return null;
  return text.length > maxLength
    ? `${text.slice(0, maxLength - 1).trimEnd()}…`
    : text;
}

/** angka dalam rentang wajar, selain itu null */
export function cleanNumber(
  value: unknown,
  min: number,
  max: number,
): number | null {
  const number =
    typeof value === 'string' ? Number(value.replace(',', '.')) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) return null;
  const rounded = Math.round(number);
  return rounded >= min && rounded <= max ? rounded : null;
}

/** alasan dari backend sendiri kalau alasan model kosong/aneh */
function fallbackReason(product: CatalogEntry, context: string): string {
  return `${product.name} (${product.motif}) dipilih karena sesuai dengan ${context}.`;
}

/**
 * ambil item yang valid: productId harus ada di katalog yang boleh dipilih,
 * gak boleh dobel, alasan dicek panjangnya
 */
function normalizeItems(
  rawItems: unknown,
  catalog: Map<string, CatalogEntry>,
  limit: number,
  context: string,
): NormalizedItem[] {
  if (!Array.isArray(rawItems)) return [];
  const result: NormalizedItem[] = [];
  const seen = new Set<string>();

  for (const raw of rawItems) {
    if (result.length >= limit) break;
    if (!raw || typeof raw !== 'object') continue;
    const entry = raw as Record<string, unknown>;
    const productId =
      typeof entry.productId === 'string' ? entry.productId.trim() : '';
    const product = catalog.get(productId);
    // id karangan model, produk yang gak dijual, atau dobel dibuang
    if (!product || seen.has(productId)) continue;
    seen.add(productId);

    const reason = cleanText(entry.reason, MAX_REASON_LENGTH);
    result.push({
      productId,
      reason:
        reason && reason.length >= MIN_REASON_LENGTH
          ? reason
          : fallbackReason(product, context),
    });
  }
  return result;
}

/**
 * hasil rekomendasi admin. kalau gak ada item valid,
 * pakai pilihan cadangan dari data toko (urut penjualan & stok)
 */
export function normalizeRecommendation(
  raw: unknown,
  catalog: Map<string, CatalogEntry>,
  backupIds: string[],
  limit: number,
): RecommendationResult {
  const parsed = safeParseJson(raw);
  const items = normalizeItems(
    parsed?.items,
    catalog,
    limit,
    'arahan tren dari admin',
  );
  if (items.length > 0) return { items, source: 'AI' };

  const backup = backupIds
    .filter((id) => catalog.has(id))
    .slice(0, limit)
    .map((productId) => ({
      productId,
      reason:
        'Dipilih otomatis dari data penjualan dan stok karena AI tidak memberi hasil yang valid.',
    }));
  return { items: backup, source: 'FALLBACK' };
}

/** hasil pencarian pelanggan: profil badan + produk yang cocok */
export function normalizeFinder(
  raw: unknown,
  catalog: Map<string, CatalogEntry>,
): FinderResult {
  const parsed = safeParseJson(raw);
  const profileRaw =
    parsed?.profile && typeof parsed.profile === 'object'
      ? (parsed.profile as Record<string, unknown>)
      : {};

  return {
    profile: {
      heightCm: cleanNumber(profileRaw.heightCm, 100, 220),
      weightKg: cleanNumber(profileRaw.weightKg, 25, 200),
      occasion: cleanText(profileRaw.occasion, 60),
      impression: cleanText(profileRaw.impression, 60),
      color: cleanText(profileRaw.color, 40),
    },
    items: normalizeItems(
      parsed?.items,
      catalog,
      MAX_FINDER_ITEMS,
      'kebutuhan yang kamu tulis',
    ),
  };
}
