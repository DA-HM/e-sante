import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EnableMfaDto {
  @ApiProperty({
    description: 'MFA method to enable',
    example: 'TOTP',
    enum: ['TOTP', 'SMS', 'EMAIL'],
  })
  @IsString()
  @IsNotEmpty()
  method: string;
}

export class DisableMfaDto {
  @ApiProperty({
    description: 'Current password for verification',
    example: 'currentPassword123!',
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    description: 'MFA code for verification',
    example: '123456',
  })
  @IsString()
  @IsNotEmpty()
  mfaCode: string;
}

export class MfaSetupResponseDto {
  @ApiProperty({
    description: 'Secret key for TOTP setup',
  })
  secret: string;

  @ApiProperty({
    description: 'QR code URL for authenticator app',
  })
  qrCodeUrl: string;

  @ApiProperty({
    description: 'Backup codes for account recovery',
    type: [String],
  })
  backupCodes: string[];
}
