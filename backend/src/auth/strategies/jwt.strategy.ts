import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { getJwtSecret } from '../jwt-secret';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(config), // la misma clave que usa auth.module
    });
  }

  async validate(payload: any) {
    // El payload es el objeto que se firmó en el JWT (con sub, email, role)
    return { 
      id: payload.sub, 
      email: payload.email, 
      role: payload.role,
      sub: payload.sub // Mantener sub para compatibilidad
    };
  }
}
