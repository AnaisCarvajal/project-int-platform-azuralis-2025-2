import { APP_GUARD } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { getJwtSecret } from './auth/jwt-secret';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { JwtStrategy } from './auth/strategies/jwt.strategy';
import { AuthController } from './auth/auth.controller';
import { UsersController } from './auth/users.controller';
import { UsersService } from './auth/users.service';
import { PatientsController } from './patients/patients.controller';
import { CareTeamController } from './patients/care-team/care-team.controller';
import { PatientNotesController } from './patients/notes/patient-notes.controller';
import { PatientDocumentsController } from './patients/documents/patient-documents.controller';
import { EmergencyAccessController } from './patients/emergency-access/emergency-access.controller';
import { ClientIpThrottlerGuard } from './shared/client-ip-throttler.guard';

const secret = 'clave-solo-para-pruebas-automaticas-0123456789';
const ok = new Proxy({}, { get: (_t, p) => (p === 'then' ? undefined : async () => ({ ok: true })) });

describe('Control de acceso', () => {
  let app: INestApplication;
  let url: string;
  let jwt: JwtService;
  let auth: Record<string, string>;

  beforeEach(async () => {
    const mod = await Test.createTestingModule({
      imports: [PassportModule, JwtModule.register({ secret }), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }])],
      controllers: [
        AuthController, UsersController, PatientsController, CareTeamController,
        PatientNotesController, PatientDocumentsController, EmergencyAccessController,
      ],
      providers: [
        { provide: ConfigService, useValue: { get: () => secret } },
        JwtStrategy,
        { provide: APP_GUARD, useClass: ClientIpThrottlerGuard },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
      ],
    })
      .useMocker((t) => (typeof t === 'function' && t.name.endsWith('Service') ? ok : undefined))
      .compile();
    app = mod.createNestApplication();
    await app.listen(0, '127.0.0.1');
    url = await app.getUrl();
    jwt = mod.get(JwtService);
    auth = { Authorization: `Bearer ${jwt.sign({ sub: 'u1', email: 'a@b.cl', role: 'doctor' })}` };
  });

  afterEach(() => app.close());

  const status = async (method: string, path: string, headers = {}) =>
    (await fetch(url + path, { method, headers })).status;

  it.each([
    ['GET', '/patients'], ['POST', '/patients'], ['GET', '/patients/1'], ['PUT', '/patients/1'],
    ['DELETE', '/patients/1'], ['GET', '/patients/1/qr'], ['GET', '/patients/search/by-rut/1-9'],
    ['GET', '/patients/1/notes'], ['GET', '/patients/1/documents'], ['GET', '/patient-notes'],
    ['DELETE', '/patient-notes/1'], ['GET', '/patient-documents'], ['POST', '/patient-documents'],
    ['GET', '/patient-documents/1/download-url'], ['GET', '/care-team'], ['GET', '/users/u1'],
  ])('%s %s sin sesión responde 401', async (method, path) => {
    expect(await status(method, path)).toBe(401);
  });

  it('rechaza una sesión firmada con otra clave', async () => {
    const forged = jwt.sign({ sub: 'x', role: 'doctor' }, { secret: 'otra-clave-cualquiera' });
    expect(await status('GET', '/patients', { Authorization: `Bearer ${forged}` })).toBe(401);
  });

  it('con sesión permite ver pacientes', async () => {
    expect(await status('GET', '/patients', auth)).toBe(200);
  });

  it.each(['register', 'verify-email', 'resend-verification-email', 'login', 'forgot-password', 'reset-password'])(
    '/auth/%s funciona sin sesión',
    async (path) => {
      expect([201, 400]).toContain(await status('POST', `/auth/${path}`));
    },
  );

  it('no permite editar a otro usuario', async () => {
    expect(await status('PUT', '/users/u1', auth)).toBe(200);
    expect(await status('PUT', '/users/u2', auth)).toBe(403);
    expect(await status('POST', '/users/u2/search-history', auth)).toBe(403);
  });

  it('el acceso de emergencia es público y limita a 5 por minuto por cliente', async () => {
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) {
      codes.push(await status('POST', '/emergency-access/x', { 'cf-connecting-ip': '1.1.1.1' }));
    }
    expect(codes).toEqual([201, 201, 201, 201, 201, 429]);
    // Otro cliente no queda bloqueado por el primero
    expect(await status('POST', '/emergency-access/x', { 'cf-connecting-ip': '2.2.2.2' })).toBe(201);
  });
});

describe('Datos del usuario', () => {
  const stored = () => ({
    id: 'u1', name: 'Ana', role: 'patient', email: 'a@b.cl', rut: '1-9', password: 'hash',
    passwordResetToken: 'r', passwordResetExpires: new Date(),
    emailVerificationToken: 'v', emailVerificationExpires: new Date(),
  });
  const service = () =>
    new UsersService({ findOne: async () => stored(), save: async (u: any) => u } as any);
  const visible = { id: 'u1', name: 'Ana', role: 'patient', email: 'a@b.cl', rut: '1-9' };

  it('no devuelve contraseña ni códigos', async () => {
    expect(await service().findOne('u1')).toEqual(visible);
  });

  it('solo cambia los campos permitidos', async () => {
    const data = { name: 'Eva', role: 'doctor', id: 'u2', patientId: 'p9', email: 'x@y.z' } as any;
    expect(await service().update('u1', data)).toEqual({ ...visible, name: 'Eva' });
  });
});

describe('JWT_SECRET', () => {
  it.each([undefined, '', 'corta'])('no acepta %p', (value) => {
    expect(() => getJwtSecret({ get: () => value } as any)).toThrow('JWT_SECRET');
  });
});
