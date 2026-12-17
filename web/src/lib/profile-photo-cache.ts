import { profilePhotoSchema, type ProfilePhoto } from "@/contracts/user";

const STORAGE_KEY = "gymbro.profile-photo";

/** Folga antes do fim da assinatura, para não entregar um link que expira no meio do download. */
const EXPIRY_MARGIN_MS = 60_000;

type PhotoStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): PhotoStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** Instante em que o link assinado (S3 SigV4) deixa de valer; `null` se não for um link assinado. */
function expiresAt(url: URL): number | null {
  const date = url.searchParams
    .get("X-Amz-Date")
    ?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  const seconds = Number(url.searchParams.get("X-Amz-Expires"));
  if (!date || !Number.isFinite(seconds) || seconds <= 0) return null;

  const [, year, month, day, hour, minute, second] = date.map(Number);
  return Date.UTC(year, month - 1, day, hour, minute, second) + seconds * 1000;
}

function isUsable(url: URL, now: number): boolean {
  const expiry = expiresAt(url);
  return expiry !== null && expiry - EXPIRY_MARGIN_MS > now;
}

export function clearCachedPhoto(storage: PhotoStorage | null = browserStorage()): void {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // sem acesso ao storage não há o que limpar
  }
}

/** Foto guardada com link ainda válido, para exibir antes de a API responder. */
export function readCachedPhoto(
  now: number = Date.now(),
  storage: PhotoStorage | null = browserStorage(),
): ProfilePhoto | null {
  try {
    const stored = storage?.getItem(STORAGE_KEY);
    if (!stored) return null;

    const parsed = profilePhotoSchema.safeParse(JSON.parse(stored));
    const url = parsed.success ? parseUrl(parsed.data.url) : null;
    return parsed.success && url && isUsable(url, now) ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * O backend assina um link novo a cada resposta, e link novo é cache miss no navegador. Enquanto o
 * objeto for o mesmo (mesma origem e caminho; cada envio gera uma chave nova) e o link guardado
 * valer, devolve o guardado para o navegador servir a imagem do próprio cache.
 */
export function withStableUrl(
  photo: ProfilePhoto | null,
  now: number = Date.now(),
  storage: PhotoStorage | null = browserStorage(),
): ProfilePhoto | null {
  if (!photo) {
    clearCachedPhoto(storage);
    return null;
  }

  const cached = readCachedPhoto(now, storage);
  const fresh = parseUrl(photo.url);
  const known = cached ? parseUrl(cached.url) : null;
  if (cached && fresh && known && fresh.origin === known.origin && fresh.pathname === known.pathname) {
    return { ...photo, url: cached.url };
  }

  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(photo));
  } catch {
    // storage cheio ou bloqueado: a foto funciona, só não fica em cache
  }
  return photo;
}
