import { 
  IsString, 
  IsNumber, 
  IsOptional, 
  IsEnum, 
  IsDate, 
  Min, 
  Max,
  IsNotEmpty,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { DosageUnit } from '../../../libs/database/entities/medication.entity';

/**
 * DTO pour la création d'un article en stock
 * 
 * Ce DTO définit les champs requis et optionnels pour créer
 * un nouvel article dans l'inventaire d'une pharmacie.
 */
export class CreateInventoryDto {
  
  @ApiProperty({
    description: 'Identifiant unique du médicament',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsNotEmpty()
  @IsString()
  medicationId: string;

  @ApiProperty({
    description: 'Quantité actuelle en stock',
    example: 100,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  currentStock: number;

  @ApiProperty({
    description: 'Quantité minimale de stock (seuil d\'alerte)',
    example: 20,
    minimum: 0,
    default: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number = 10;

  @ApiProperty({
    description: 'Quantité maximale de stock',
    example: 500,
    minimum: 0,
    default: 1000,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxStock?: number = 1000;

  @ApiProperty({
    description: 'Date d\'expiration du lot',
    example: '2024-12-31T23:59:59Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiryDate?: Date;

  @ApiProperty({
    description: 'Numéro de lot',
    example: 'LOT2024001',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiProperty({
    description: 'Date de fabrication',
    example: '2023-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  manufactureDate?: Date;

  @ApiProperty({
    description: 'Coût d\'achat unitaire',
    example: 1.50,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  purchaseCost?: number;

  @ApiProperty({
    description: 'Prix de vente unitaire',
    example: 2.50,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sellingPrice?: number;

  @ApiProperty({
    description: 'Emplacement de stockage',
    example: 'Pharmacie A - Étagère 3 - Niveau 2',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiProperty({
    description: 'Conditions de stockage spécifiques',
    example: 'Température entre 2°C et 8°C',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  storageConditions?: string;

  @ApiProperty({
    description: 'Nombre de jours avant péremption pour alerte',
    example: 90,
    minimum: 1,
    maximum: 365,
    default: 90,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  expiryAlertDays?: number = 90;

  @ApiProperty({
    description: 'Notes internes',
    example: 'Médicament très demandé, surveiller le stock',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  /**
   * Validation personnalisée pour s'assurer que la date d'expiration
   * est postérieure à la date de fabrication
   */
  validateDates(): boolean {
    if (this.expiryDate && this.manufactureDate) {
      return this.expiryDate > this.manufactureDate;
    }
    return true;
  }

  /**
   * Validation personnalisée pour s'assurer que le prix de vente
   * est supérieur au coût d'achat
   */
  validatePrices(): boolean {
    if (this.purchaseCost && this.sellingPrice) {
      return this.sellingPrice >= this.purchaseCost;
    }
    return true;
  }

  /**
   * Validation personnalisée pour s'assurer que le stock minimum
   * est inférieur au stock maximum
   */
  validateStockLevels(): boolean {
    if (this.minStock && this.maxStock) {
      return this.minStock <= this.maxStock;
    }
    return true;
  }
}

/**
 * DTO pour la création en lot d'articles en stock
 * Permet d'ajouter plusieurs médicaments en une seule requête
 */
export class CreateInventoryBatchDto {
  
  @ApiProperty({
    description: 'Liste des articles à créer en stock',
    type: [CreateInventoryDto],
  })
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateInventoryDto)
  items: CreateInventoryDto[];
}

/**
 * DTO pour l'importation depuis un fichier CSV/Excel
 */
export class ImportInventoryDto {
  
  @ApiProperty({
    description: 'Fichier CSV ou Excel contenant les données d\'inventaire',
    type: 'string',
    format: 'binary',
  })
  file: Express.Multer.File;

  @ApiProperty({
    description: 'Options d\'importation',
    type: 'object',
  })
  @IsOptional()
  options?: {
    skipErrors?: boolean;
    updateExisting?: boolean;
    defaultMinStock?: number;
    defaultMaxStock?: number;
  };
}
