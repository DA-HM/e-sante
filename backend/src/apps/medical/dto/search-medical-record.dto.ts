import { IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationParams } from '../../../common/dto/pagination.dto';

export class SearchMedicalRecordDto extends PaginationParams {
  @ApiPropertyOptional({ description: 'ID du patient' })
  @IsOptional()
  @IsUUID()
  patientId?: string;

  @ApiPropertyOptional({ description: 'Recherche par diagnostic' })
  @IsOptional()
  @IsString()
  diagnosis?: string;

  @ApiPropertyOptional({ description: 'Date de visite (début)' })
  @IsOptional()
  @IsDateString()
  visitDateFrom?: string;

  @ApiPropertyOptional({ description: 'Date de visite (fin)' })
  @IsOptional()
  @IsDateString()
  visitDateTo?: string;
}
