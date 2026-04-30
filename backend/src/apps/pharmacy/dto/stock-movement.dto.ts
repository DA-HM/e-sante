import { 
  IsString, 
  IsNumber, 
  IsOptional, 
  IsEnum, 
  IsNotEmpty,
  Min,
  MaxLength
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { StockMovementType } from '../../../libs/database/entities/inventory.entity';

/**
 * DTO pour la création d'un mouvement de stock
 * 
 * Ce DTO définit les champs nécessaires pour enregistrer
 * un mouvement de stock (entrée, sortie, ajustement, etc.)
 */
export class StockMovementDto {
  
  @ApiProperty({
    description: 'Identifiant unique de l\'article en stock',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsNotEmpty()
  @IsString()
  inventoryId: string;

  @ApiProperty({
    description: 'Type de mouvement',
    enum: StockMovementType,
    example: StockMovementType.OUT,
  })
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @ApiProperty({
    description: 'Quantité mouvementée',
    example: 5,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({
    description: 'Motif du mouvement',
    example: 'Délivrance prescription #123',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;

  @ApiPropertyOptional({
    description: 'Référence externe (prescription, commande, etc.)',
    example: 'PRES-12345',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  reference?: string;

  @ApiPropertyOptional({
    description: 'Identifiant de l\'utilisateur effectuant le mouvement',
    example: 'user-uuid',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Observations supplémentaires',
    example: 'Patient allergique, vérifier attentivement',
  })
  @IsOptional()
  @IsString()
  observations?: string;

  /**
   * Validation personnalisée pour s'assurer que la raison
   * est fournie pour certains types de mouvements
   */
  validateReason(): boolean {
    const typesRequiringReason = [
      StockMovementType.ADJUSTMENT,
      StockMovementType.LOSS,
      StockMovementType.RETURN,
    ];
    
    if (typesRequiringReason.includes(this.type)) {
      return !!this.reason && this.reason.trim().length > 0;
    }
    
    return true;
  }

  /**
   * Validation personnalisée pour s'assurer que la référence
   * est fournie pour les mouvements liés à des documents
   */
  validateReference(): boolean {
    const typesRequiringReference = [
      StockMovementType.OUT,
      StockMovementType.IN,
    ];
    
    if (typesRequiringReference.includes(this.type)) {
      return !!this.reference && this.reference.trim().length > 0;
    }
    
    return true;
  }
}

/**
 * DTO pour la recherche de mouvements de stock
 */
export class SearchStockMovementsDto {
  
  @ApiPropertyOptional({
    description: 'Type de mouvement à filtrer',
    enum: StockMovementType,
  })
  @IsOptional()
  @IsEnum(StockMovementType)
  type?: StockMovementType;

  @ApiPropertyOptional({
    description: 'ID du médicament à filtrer',
    example: 'med-uuid',
  })
  @IsOptional()
  @IsString()
  medicationId?: string;

  @ApiPropertyOptional({
    description: 'ID de l\'utilisateur à filtrer',
    example: 'user-uuid',
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Date de début de la période',
    example: '2024-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Date de fin de la période',
    example: '2024-01-31T23:59:59Z',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Terme de recherche (raison, référence, observations)',
    example: 'prescription',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Nombre de résultats par page',
    example: 20,
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Numéro de page',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Tri par date (asc/desc)',
    enum: ['asc', 'desc'],
    example: 'desc',
    default: 'desc',
  })
  @IsOptional()
  @IsString()
  sortBy?: 'asc' | 'desc' = 'desc';
}

/**
 * DTO pour la création de mouvements en lot
 */
export class CreateStockMovementsBatchDto {
  
  @ApiProperty({
    description: 'Liste des mouvements à créer',
    type: [StockMovementDto],
  })
  @IsNotEmpty()
  movements: StockMovementDto[];

  @ApiPropertyOptional({
    description: 'Appliquer le même utilisateur à tous les mouvements',
    example: 'user-uuid',
  })
  @IsOptional()
  @IsString()
  defaultUserId?: string;

  @ApiPropertyOptional({
    description: 'Appliquer la même référence à tous les mouvements',
    example: 'BATCH-2024-001',
  })
  @IsOptional()
  @IsString()
  defaultReference?: string;
}

/**
 * DTO pour l'annulation d'un mouvement de stock
 */
export class CancelStockMovementDto {
  
  @ApiProperty({
    description: 'Raison de l\'annulation',
    example: 'Erreur de saisie corrigée',
    maxLength: 500,
  })
  @IsString()
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({
    description: 'ID du mouvement de compensation à créer',
    example: 'compensation-movement-uuid',
  })
  @IsOptional()
  @IsString()
  compensationMovementId?: string;

  @ApiPropertyOptional({
    description: 'Notes supplémentaires',
    example: 'Annulation suite à découverte d\'erreur dans le comptage',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

/**
 * DTO pour le rapport de mouvements de stock
 */
export class StockMovementReportDto {
  
  @ApiPropertyOptional({
    description: 'Période de rapport (jour, semaine, mois, année)',
    enum: ['day', 'week', 'month', 'year'],
    example: 'month',
  })
  @IsOptional()
  @IsString()
  period?: 'day' | 'week' | 'month' | 'year';

  @ApiPropertyOptional({
    description: 'Date de début du rapport',
    example: '2024-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Date de fin du rapport',
    example: '2024-01-31T23:59:59Z',
  })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Filtres additionnels',
    type: 'object',
  })
  @IsOptional()
  filters?: {
    medicationIds?: string[];
    userIds?: string[];
    types?: StockMovementType[];
    pharmacyIds?: string[];
  };

  @ApiPropertyOptional({
    description: 'Format du rapport',
    enum: ['json', 'csv', 'pdf', 'excel'],
    example: 'json',
  })
  @IsOptional()
  @IsString()
  format?: 'json' | 'csv' | 'pdf' | 'excel';

  @ApiPropertyOptional({
    description: 'Inclure les détails complets',
    example: true,
  })
  @IsOptional()
  @IsString()
  includeDetails?: boolean;
}
