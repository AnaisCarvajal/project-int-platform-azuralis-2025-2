import { Module } from '@nestjs/common';
import { R2StorageService } from './r2-storage.service';
import { LocalFilesController } from './local-files.controller';

@Module({
  controllers: [LocalFilesController],
  providers: [R2StorageService],
  exports: [R2StorageService],
})
export class SharedModule {}