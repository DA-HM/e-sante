import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';

/**
 * Énumération des types de médicaments
 */
export enum MedicationType {
  GENERIC = 'generic',
  BRAND = 'brand',
  VACCINE = 'vaccine',
  MEDICAL_DEVICE = 'medical_device',
  SUPPLEMENT = 'supplement',
}

/**
 * Énumération des catégories de médicaments
 */
export enum MedicationCategory {
  ANALGESIC = 'analgesic',
  ANTIBIOTIC = 'antibiotic',
  ANTIVIRAL = 'antiviral',
  ANTIINFLAMMATORY = 'antiinflammatory',
  ANTIDEPRESSANT = 'antidepressant',
  ANTIDIABETIC = 'antidiabetic',
  ANTIHYPERTENSIVE = 'antihypertensive',
  VITAMIN = 'vitamin',
  VACCINE = 'vaccine',
  OTHER = 'other',
}

/**
 * Énumération des unités de dosage
 */
export enum DosageUnit {
  MG = 'mg',
  G = 'g',
  ML = 'ml',
  IU = 'iu',
  TABLET = 'tablet',
  CAPSULE = 'capsule',
  SYRINGE = 'syringe',
  VIAL = 'vial',
  DROPS = 'drops',
  PATCH = 'patch',
}

/**
 * Entité Medication - Représente un médicament dans le système
 * 
 * Cette entité contient toutes les informations sur les médicaments
 * disponibles dans les pharmacies, y compris leurs caractéristiques,
 * posologies, et informations réglementaires.
 */
@Entity('medications')
@Index(['codeCIP']) // Index pour recherche rapide par code CIP
@Index(['name']) // Index pour recherche par nom
@Index(['active']) // Index pour filtrer les médicaments actifs
export class Medication {
  @ApiProperty({
    description: 'Identifiant unique du médicament',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Code CIP (Code Identifiant de Présentation) du médicament',
    example: '3400936543210',
  })
  @Column({ unique: true, length: 13 })
  @IsString()
  codeCIP: string;

  @ApiProperty({
    description: 'Nom commercial du médicament',
    example: 'Doliprane 500mg',
  })
  @Column({ length: 255 })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Nom générique du médicament',
    example: 'Paracétamol',
  })
  @Column({ length: 255 })
  @IsString()
  genericName: string;

  @ApiProperty({
    description: 'Description détaillée du médicament',
    example: 'Antalgique et antipyrétique à base de paracétamol',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Type de médicament',
    enum: MedicationType,
    example: MedicationType.GENERIC,
  })
  @Column({
    type: 'enum',
    enum: MedicationType,
    default: MedicationType.GENERIC,
  })
  @IsEnum(MedicationType)
  type: MedicationType;

  @ApiProperty({
    description: 'Catégorie thérapeutique du médicament',
    enum: MedicationCategory,
    example: MedicationCategory.ANALGESIC,
  })
  @Column({
    type: 'enum',
    enum: MedicationCategory,
    default: MedicationCategory.OTHER,
  })
  @IsEnum(MedicationCategory)
  category: MedicationCategory;

  @ApiProperty({
    description: 'Dosage du médicament',
    example: 500,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber()
  @Min(0)
  dosage: number;

  @ApiProperty({
    description: 'Unité de dosage',
    enum: DosageUnit,
    example: DosageUnit.MG,
  })
  @Column({
    type: 'enum',
    enum: DosageUnit,
    default: DosageUnit.MG,
  })
  @IsEnum(DosageUnit)
  dosageUnit: DosageUnit;

  @ApiProperty({
    description: 'Voie d\'administration',
    example: 'Orale',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  administrationRoute?: string;

  @ApiProperty({
    description: 'Forme pharmaceutique',
    example: 'Comprimé pelliculé',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  form?: string;

  @ApiProperty({
    description: 'Conditionnement',
    example: 'Boîte de 16 comprimés',
  })
  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsString()
  packaging?: string;

  @ApiProperty({
    description: 'Laboratoire fabricant',
    example: 'Sanofi',
  })
  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsString()
  manufacturer?: string;

  @ApiProperty({
    description: 'Numéro d\'autorisation de mise sur le marché',
    example: 'AMM 3400936543210',
  })
  @Column({ length: 50, nullable: true })
  @IsOptional()
  @IsString()
  ammNumber?: string;

  @ApiProperty({
    description: 'Classe thérapeutique ATC',
    example: 'N02BE01',
  })
  @Column({ length: 20, nullable: true })
  @IsOptional()
  @IsString()
  atcCode?: string;

  @ApiProperty({
    description: 'Indications thérapeutiques',
    example: 'Traitement de la douleur légère à modérée',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  indications?: string;

  @ApiProperty({
    description: 'Contre-indications',
    example: 'Insuffisance hépatique sévère',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  contraindications?: string;

  @ApiProperty({
    description: 'Effets secondaires principaux',
    example: 'Rarement : réactions allergiques',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  sideEffects?: string;

  @ApiProperty({
    description: 'Posologie habituelle',
    example: '1 comprimé à renouveler si nécessaire toutes les 4 heures',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  dosageInstructions?: string;

  @ApiProperty({
    description: 'Prix de vente TTC',
    example: 2.50,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({
    description: 'Taux de remboursement',
    example: 65,
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  reimbursementRate?: number;

  @ApiProperty({
    description: 'Statut d\'active du médicament',
    example: true,
  })
  @Column({ default: true })
  active: boolean;

  @ApiProperty({
    description: 'Nécessite une prescription',
    example: true,
  })
  @Column({ default: true })
  requiresPrescription: boolean;

  @ApiProperty({
    description: 'Médicament stupéfiant',
    example: false,
  })
  @Column({ default: false })
  isNarcotic: boolean;

  @ApiProperty({
    description: 'Médicament dérivé du sang',
    example: false,
  })
  @Column({ default: false })
  isBloodDerived: boolean;

  @ApiProperty({
    description: 'Stock de sécurité minimum',
    example: 10,
  })
  @Column({ type: 'int', default: 10 })
  @IsNumber()
  @Min(0)
  safetyStock: number;

  @ApiProperty({
    description: 'Stock maximum recommandé',
    example: 1000,
  })
  @Column({ type: 'int', default: 1000 })
  @IsNumber()
  @Min(0)
  maxStock: number;

  @ApiProperty({
    description: 'Durée de conservation en jours',
    example: 1095,
  })
  @Column({ type: 'int', nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  shelfLifeDays?: number;

  @ApiProperty({
    description: 'Conditions de stockage',
    example: 'Température ambiante (< 25°C)',
  })
  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsString()
  storageConditions?: string;

  // Relations
  @OneToMany(() => 'Inventory', 'medication')
  inventories: any[];

  @OneToMany(() => 'Dispensing', 'medication')
  dispensings: any[];

  @OneToMany(() => 'DrugInteraction', 'medication1')
  interactionsAsMedication1: any[];

  @OneToMany(() => 'DrugInteraction', 'medication2')
  interactionsAsMedication2: any[];

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-01T00:00:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour',
    example: '2024-01-01T00:00:00Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}
