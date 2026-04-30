import { 
  IsString, 
  IsNumber, 
  IsOptional, 
  IsDate, 
  Min, 
  Max,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO pour la mise à jour d'un article en stock
 * 
 * Ce DTO définit les champs modifiables pour mettre à jour
 * un article existant dans l'inventaire.
 */
export class UpdateInventoryDto {
  
  @ApiPropertyOptional({
    description: 'Quantité actuelle en stock',
    example: 150,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  currentStock?: number;

  @ApiPropertyOptional({
    description: 'Quantité minimale de stock (seuil d\'alerte)',
    example: 25,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStock?: number;

  @ApiPropertyOptional({
    description: 'Quantité maximale de stock',
    example: 600,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxStock?: number;

  @ApiPropertyOptional({
    description: 'Date d\'expiration du lot',
    example: '2024-12-31T23:59:59Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expiryDate?: Date;

  @ApiPropertyOptional({
    description: 'Numéro de lot',
    example: 'LOT2024001',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiPropertyOptional({
    description: 'Date de fabrication',
    example: '2023-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  manufactureDate?: Date;

  @ApiPropertyOptional({
    description: 'Coût d\'achat unitaire',
    example: 1.60,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  purchaseCost?: number;

  @ApiPropertyOptional({
    description: 'Prix de vente unitaire',
    example: 2.75,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sellingPrice?: number;

  @ApiPropertyOptional({
    description: 'Emplacement de stockage',
    example: 'Pharmacie A - Étagère 3 - Niveau 2',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiPropertyOptional({
    description: 'Conditions de stockage spécifiques',
    example: 'Température entre 2°C et 8°C',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  storageConditions?: string;

  @ApiPropertyOptional({
    description: 'Date du dernier inventaire',
    example: '2024-01-15T10:30:00Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastInventoryDate?: Date;

  @ApiPropertyOptional({
    description: 'Nombre de jours avant péremption pour alerte',
    example: 90,
    minimum: 1,
    maximum: 365,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  expiryAlertDays?: number;

  @ApiPropertyOptional({
    description: 'Quantité réservée (non disponible pour la vente)',
    example: 5,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  reservedQuantity?: number;

  @ApiPropertyOptional({
    description: 'Quantité en commande (en attente de réception)',
    example: 50,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  orderedQuantity?: number;

  @ApiPropertyOptional({
    description: 'Fréquence de rotation du stock (jours)',
    example: 30,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  stockTurnoverDays?: number;

  @ApiPropertyOptional({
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

  /**
   * Validation personnalisée pour s'assurer que la quantité réservée
   * ne dépasse pas le stock actuel
   */
  validateReservedQuantity(): boolean {
    if (this.currentStock && this.reservedQuantity) {
      return this.reservedQuantity <= this.currentStock;
    }
    return true;
  }
}

/**
 * DTO pour l'ajustement de stock
 * Utilisé pour les corrections manuelles de stock
 */
export class AdjustStockDto {
  
  @ApiProperty({
    description: 'Nouvelle quantité de stock',
    example: 120,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  newStock: number;

  @ApiProperty({
    description: 'Raison de l\'ajustement',
    example: 'Inventaire physique - correction de comptage',
    maxLength: 500,
  })
  @IsString()
  reason: string;

  @ApiPropertyOptional({
    description: 'Référence externe (bon de livraison, etc.)',
    example: 'BL-2024-001',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiPropertyOptional({
    description: 'Observations supplémentaires',
    example: 'Différence due à une erreur de comptage initial',
  })
  @IsOptional()
  @IsString()
  observations?: string;
}

/**
 * DTO pour le transfert de stock entre pharmacies
 */
export class TransferStockDto {
  
  @ApiProperty({
    description: 'ID de la pharmacie destinataire',
    example: 'pharmacy-destination-uuid',
  })
  @IsString()
  targetPharmacyId: string;

  @ApiProperty({
    description: 'Quantité à transférer',
    example: 25,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({
    description: 'Raison du transfert',
    example: 'Réapprovisionnement suite à rupture de stock',
    maxLength: 500,
  })
  @IsString()
  reason: string;

  @ApiPropertyOptional({
    description: 'Urgence du transfert',
    enum: ['NORMAL', 'URGENT', 'EMERGENCY'],
    example: 'NORMAL',
  })
  @IsOptional()
  @IsString()
  urgency?: 'NORMAL' | 'URGENT' | 'EMERGENCY';

  @ApiPropertyOptional({
    description: 'Date souhaitée de réception',
    example: '2024-01-20T00:00:00Z',
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  requestedDeliveryDate?: Date;

  @ApiPropertyOptional({
    description: 'Notes pour le destinataire',
    example: 'Médicaments conservés à température ambiante',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * DTO pour la mise à jour en lot d'articles en stock
 */
export class UpdateInventoryBatchDto {
  
  @ApiProperty({
    description: 'Liste des articles à mettre à jour',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'ID de l\'inventory' },
        updates: { type: 'object', description: 'Données de mise à jour' }
      }
    }
  })
  @IsNotEmpty()
  items: Array<{
    id: string;
    updates: UpdateInventoryDto;
  }>;

  @ApiPropertyOptional({
    description: 'Appliquer les mêmes mises à jour à tous les articles',
    type: 'object',
  })
  @IsOptional()
  applyToAll?: UpdateInventoryDto;
}
