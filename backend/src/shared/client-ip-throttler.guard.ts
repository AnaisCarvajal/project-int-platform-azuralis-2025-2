import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * En Render todo el tráfico llega a través de Cloudflare, así que req.ip es la
 * IP del proxy y el límite se compartiría entre todos los usuarios.
 * Cloudflare escribe la IP real del cliente en CF-Connecting-IP.
 */
@Injectable()
export class ClientIpThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return req.headers['cf-connecting-ip'] ?? req.ip;
  }
}
