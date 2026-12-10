import { createHmac, timingSafeEqual } from 'crypto';
import { resolve, sep } from 'path';

// Solo para desarrollo: sin Cloudflare R2, los archivos se guardan en backend/uploads
const ROOT = resolve(process.cwd(), 'uploads');

export const isLocalStorage = () =>
  process.env.NODE_ENV === 'development' && !process.env.R2_BUCKET_NAME;

export const localBaseUrl = () => `http://localhost:${process.env.PORT || 3000}/local-files`;

/** Ruta en disco del archivo; rechaza las que salgan de la carpeta uploads. */
export function localPath(key: string): string {
  const path = resolve(ROOT, key);
  if (!path.startsWith(ROOT + sep)) throw new Error('Ruta de archivo inválida');
  return path;
}

const sign = (key: string, exp: string) =>
  createHmac('sha256', process.env.JWT_SECRET!).update(`${exp}:${key}`).digest('hex');

export function signLocalUrl(key: string, minutes: number): string {
  const exp = String(Date.now() + minutes * 60_000);
  return `${localBaseUrl()}?${new URLSearchParams({ key, exp, sig: sign(key, exp) })}`;
}

export function isValidSignature(key: string, exp: string, sig: string): boolean {
  const expected = Buffer.from(sign(key, exp));
  const received = Buffer.from(sig);
  return (
    Number(exp) > Date.now() &&
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}
