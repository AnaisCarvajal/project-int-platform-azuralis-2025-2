import { Body, Controller, ForbiddenException, Get, Param, Put, Post, Req, UseGuards, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private assertSelf(req: any, id: string) {
    if (req.user.sub.toLowerCase() !== id.toLowerCase()) {
      throw new ForbiddenException('No puedes editar a otro usuario');
    }
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  searchUsers(@Query('query') query: string) {
    console.log('🔎 search query:', query);
    return this.usersService.search(query);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateData: any, @Req() req: any) {
    this.assertSelf(req, id);
    return this.usersService.update(id, updateData);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post(':id/search-history')
  @UseGuards(JwtAuthGuard)
  async addSearchHistory(
    @Param('id') id: string,
    @Body() body: { patientId: string; patientRut: string },
    @Req() req: any,
  ) {
    this.assertSelf(req, id);
    return this.usersService.addSearchHistory(id, body.patientId, body.patientRut);
  }
}
