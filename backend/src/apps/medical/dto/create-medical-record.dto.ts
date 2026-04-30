import { IsString, IsOptional, IsUUID, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMedicalRecordDto {
  @ApiProperty({ description: 'ID du patient' })
  @IsUUID()
  patientId: string;

  @ApiProperty({ description: 'Diagnostic' })
  @IsString()
  diagnosis: string;

  @ApiPropertyOptional({ description: 'Symptômes' })
  @IsOptional()
  @IsString()
  symptoms?: string;

  @ApiPropertyOptional({ description: 'Traitement prescrit' })
  @IsOptional()
  @IsString()
  treatment?: string;

  @ApiPropertyOptional({ description: 'Notes du médecin' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Date de visite' })
  @IsDateString()
  visitDate: string;
}
