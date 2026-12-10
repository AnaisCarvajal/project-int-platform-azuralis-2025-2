import { ConfigService } from '@nestjs/config';

/** Sin una clave propia el servidor no arranca: nunca hay clave de respaldo. */
export function getJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET');
  if (!secret || secret.length < 32) {
    throw new Error('Falta JWT_SECRET o tiene menos de 32 caracteres');
  }
  return secret;
}
