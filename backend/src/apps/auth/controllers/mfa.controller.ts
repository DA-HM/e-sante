import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { MfaService } from '../services/mfa.service';
import { EnableMfaDto, DisableMfaDto } from '../dto/enable-mfa.dto';
import { VerifyMfaDto } from '../dto/verify-mfa.dto';

@ApiTags('MFA')
@Controller('auth/mfa')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MfaController {
  constructor(private readonly mfaService: MfaService) {}

  @Post('enable')
  @ApiOperation({ summary: 'Enable MFA for current user' })
  @ApiResponse({ status: 200, description: 'MFA enabled successfully' })
  async enableMfa(
    @Req() req: Request,
    @Body() enableMfaDto: EnableMfaDto,
  ) {
    const user = req.user as any;
    return this.mfaService.enableMfa(user.id, enableMfaDto.method);
  }

  @Post('disable')
  @ApiOperation({ summary: 'Disable MFA for current user' })
  @ApiResponse({ status: 200, description: 'MFA disabled successfully' })
  async disableMfa(
    @Req() req: Request,
    @Body() disableMfaDto: DisableMfaDto,
  ) {
    const user = req.user as any;
    return this.mfaService.disableMfa(user.id, disableMfaDto);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify MFA code' })
  @ApiResponse({ status: 200, description: 'MFA code verified' })
  async verifyMfa(
    @Req() req: Request,
    @Body() verifyMfaDto: VerifyMfaDto,
  ) {
    return this.mfaService.verifyMfaCode(verifyMfaDto.mfaSessionId, verifyMfaDto.mfaCode);
  }

  @Get('setup')
  @ApiOperation({ summary: 'Get MFA setup information' })
  @ApiResponse({ status: 200, description: 'MFA setup info retrieved' })
  async getMfaSetup(@Req() req: Request) {
    const user = req.user as any;
    return this.mfaService.getMfaSetup(user.id);
  }
}
