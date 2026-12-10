import { Controller, Post, Param, Body } from '@nestjs/common';
import { EmergencyAccessService } from './emergency-access.service';
import { EmergencyAccessDto } from '../dto/emergency-access.dto';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../auth/public.decorator';

@Controller('emergency-access')
export class EmergencyAccessController {
  constructor(
    private readonly emergencyAccessService: EmergencyAccessService,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post(':qrCode')
  async registerAccess(
    @Param('qrCode') qrCode: string,
    @Body() emergencyAccessDto: EmergencyAccessDto,
  ) {
    return this.emergencyAccessService.registerEmergencyAccess(
      qrCode,
      emergencyAccessDto,
    );
  }
}
