import { Controller, ForbiddenException, Get, NotFoundException, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { existsSync } from 'fs';
import { Public } from '../auth/public.decorator';
import { isLocalStorage, isValidSignature, localPath } from './local-files';

/** Entrega los archivos guardados en el PC. Solo funciona en desarrollo, con enlace firmado. */
@Controller('local-files')
export class LocalFilesController {
  @Public()
  @Get()
  get(
    @Query('key') key: string,
    @Query('exp') exp: string,
    @Query('sig') sig: string,
    @Res() res: Response,
  ) {
    if (!isLocalStorage()) throw new NotFoundException();
    if (!isValidSignature(String(key), String(exp), String(sig))) {
      throw new ForbiddenException('Enlace inválido o vencido');
    }
    const path = localPath(String(key));
    if (!existsSync(path)) throw new NotFoundException('Archivo no encontrado');
    res.sendFile(path);
  }
}
