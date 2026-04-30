import { IsNumber, IsOptional, IsUUID, IsDateString, IsString, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateVitalSignsDto {
  @ApiProperty({ description: 'ID du patient' })
  @IsUUID()
  patientId: string;

  @ApiPropertyOptional({ description: 'Température (°C)' })
  @IsOptional()
  @IsNumber()
  @Min(35)
  @Max(42)
  temperature?: number;

  @ApiPropertyOptional({ description: 'Fréquence cardiaque (bpm)' })
  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(200)
  heartRate?: number;

  @ApiPropertyOptional({ description: 'Pression artérielle systolique (mmHg)' })
  @IsOptional()
  @IsNumber()
  @Min(70)
  @Max(200)
  systolicPressure?: number;

  @ApiPropertyOptional({ description: 'Pression artérielle diastolique (mmHg)' })
  @IsOptional()
  @IsNumber()
  @Min(40)
  @Max(130)
  diastolicPressure?: number;

  @ApiPropertyOptional({ description: 'Fréquence respiratoire (rpm)' })
  @IsOptional()
  @IsNumber()
  @Min(8)
  @Max(40)
  respiratoryRate?: number;

  @ApiPropertyOptional({ description: 'Saturation en oxygène (%)' })
  @IsOptional()
  @IsNumber()
  @Min(70)
  @Max(100)
  oxygenSaturation?: number;

  @ApiPropertyOptional({ description: 'Poids (kg)' })
  @IsOptional()
  @IsNumber()
  @Min(0.5)
  @Max(300)
  weight?: number;

  @ApiPropertyOptional({ description: 'Taille (cm)' })
  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(250)
  height?: number;

  @ApiPropertyOptional({ description: 'Date de mesure' })
  @IsOptional()
  @IsDateString()
  measuredAt?: string;

  @ApiPropertyOptional({ description: 'Notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
