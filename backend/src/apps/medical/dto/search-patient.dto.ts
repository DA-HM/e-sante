import { IsOptional, IsString, IsEnum, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Gender, BloodType } from '@e-sante/shared';
import { PaginationParams } from '../../../common/dto/pagination.dto';

export class SearchPatientDto extends PaginationParams {
  @ApiPropertyOptional({ description: 'Recherche par nom, prénom ou email' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ description: 'Filtrer par genre' })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional({ description: 'Filtrer par groupe sanguin' })
  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @ApiPropertyOptional({ description: 'Date de naissance minimale' })
  @IsOptional()
  @IsDateString()
  dateOfBirthFrom?: string;

  @ApiPropertyOptional({ description: 'Date de naissance maximale' })
  @IsOptional()
  @IsDateString()
  dateOfBirthTo?: string;
}
