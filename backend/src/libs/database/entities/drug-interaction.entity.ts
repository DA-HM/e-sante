import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';

/**
 * Énumération des niveaux de sévérité des interactions
 */
export enum InteractionSeverity {
  MINOR = 'minor',           // Mineure - surveillance
  MODERATE = 'moderate',     // Modérée - ajustement posologique
  MAJOR = 'major',           // Majeure - éviter l'association
  CONTRAINDICATED = 'contraindicated',  // Contre-indiquée - ne pas associer
}

/**
 * Énumération des types d'interaction
 */
export enum InteractionType {
  PHARMACODYNAMIC = 'pharmacodynamic',    // Pharmacodynamique
  PHARMACOKINETIC = 'pharmacokinetic',    // Pharmacocinétique
  CHEMICAL = 'chemical',                  // Chimique
  PHYSIOLOGICAL = 'physiological',        // Physiologique
  UNKNOWN = 'unknown',                    // Inconnue
}

/**
 * Énumération des mécanismes d'interaction
 */
export enum InteractionMechanism {
  SYNERGISM = 'synergism',                // Synergisme
  ANTAGONISM = 'antagonism',              // Antagonisme
  ENZYME_INHIBITION = 'enzyme_inhibition', // Inhibition enzymatique
  ENZYME_INDUCTION = 'enzyme_induction',   // Induction enzymatique
  ABSORPTION_BLOCKED = 'absorption_blocked', // Blocage absorption
  EXCRETION_BLOCKED = 'excretion_blocked',   // Blocage excrétion
  COMPETITIVE_BINDING = 'competitive_binding', // Liaison compétitive
  UNKNOWN = 'unknown',                    // Inconnu
}

/**
 * Entité DrugInteraction - Gestion des interactions médicamenteuses
 * 
 * Cette entité gère la détection et la documentation des interactions
 * entre médicaments pour assurer la sécurité des prescriptions et
 * délivrances pharmaceutiques.
 */
@Entity('drug_interactions')
@Index(['medication1', 'medication2']) // Index composite pour recherche rapide
@Index(['severity']) // Index pour filtrer par sévérité
@Index(['active']) // Index pour filtrer les interactions actives
export class DrugInteraction {
  @ApiProperty({
    description: 'Identifiant unique de l\'interaction',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Premier médicament de l\'interaction',
    type: 'object',
    example: { id: 'med1-uuid', name: 'Warfarine' },
  })
  @ManyToOne(() => 'Medication', 'interactionsAsMedication1')
  medication1: any;

  @ApiProperty({
    description: 'Identifiant du premier médicament',
    example: 'med1-uuid',
  })
  @Column()
  medication1Id: string;

  @ApiProperty({
    description: 'Deuxième médicament de l\'interaction',
    type: 'object',
    example: { id: 'med2-uuid', name: 'Aspirine' },
  })
  @ManyToOne(() => 'Medication', 'interactionsAsMedication2')
  medication2: any;

  @ApiProperty({
    description: 'Identifiant du deuxième médicament',
    example: 'med2-uuid',
  })
  @Column()
  medication2Id: string;

  @ApiProperty({
    description: 'Niveau de sévérité de l\'interaction',
    enum: InteractionSeverity,
    example: InteractionSeverity.MAJOR,
  })
  @Column({
    type: 'enum',
    enum: InteractionSeverity,
    default: InteractionSeverity.MODERATE,
  })
  @IsEnum(InteractionSeverity)
  severity: InteractionSeverity;

  @ApiProperty({
    description: 'Type d\'interaction',
    enum: InteractionType,
    example: InteractionType.PHARMACOKINETIC,
  })
  @Column({
    type: 'enum',
    enum: InteractionType,
    default: InteractionType.UNKNOWN,
  })
  @IsEnum(InteractionType)
  type: InteractionType;

  @ApiProperty({
    description: 'Mécanisme de l\'interaction',
    enum: InteractionMechanism,
    example: InteractionMechanism.ENZYME_INHIBITION,
  })
  @Column({
    type: 'enum',
    enum: InteractionMechanism,
    default: InteractionMechanism.UNKNOWN,
  })
  @IsEnum(InteractionMechanism)
  mechanism: InteractionMechanism;

  @ApiProperty({
    description: 'Description clinique de l\'interaction',
    example: 'Augmentation du risque hémorragique',
  })
  @Column({ type: 'text' })
  @IsString()
  clinicalDescription: string;

  @ApiProperty({
    description: 'Effet clinique de l\'interaction',
    example: 'Augmentation de l\'INR et risque de saignement',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  clinicalEffect?: string;

  @ApiProperty({
    description: 'Symptômes à surveiller',
    example: 'Saignements inhabituels, hématomes',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  symptomsToMonitor?: string;

  @ApiProperty({
    description: 'Recommandations cliniques',
    example: 'Surveiller l\'INR régulièrement, ajuster la dose de warfarine',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  clinicalRecommendations?: string;

  @ApiProperty({
    description: 'Actions recommandées',
    enum: ['monitor', 'adjust_dose', 'avoid_combination', 'alternative_therapy'],
    example: 'monitor',
  })
  @Column({
    type: 'enum',
    enum: ['monitor', 'adjust_dose', 'avoid_combination', 'alternative_therapy'],
    default: 'monitor',
  })
  @IsEnum(['monitor', 'adjust_dose', 'avoid_combination', 'alternative_therapy'])
  recommendedAction: string;

  @ApiProperty({
    description: 'Délai d\'apparition de l\'interaction',
    example: 'Quelques jours à semaines',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  onsetTime?: string;

  @ApiProperty({
    description: 'Durée de l\'interaction après arrêt',
    example: '1-2 semaines après arrêt',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  duration?: string;

  @ApiProperty({
    description: 'Facteurs de risque aggravants',
    example: 'Personnes âgées, insuffisance rénale',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  riskFactors?: string;

  @ApiProperty({
    description: 'Populations à risque',
    example: 'Patients sous anticoagulants, personnes âgées',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  atRiskPopulations?: string;

  @ApiProperty({
    description: 'Evidence level (niveau de preuve)',
    enum: ['A', 'B', 'C', 'D', 'X'],
    example: 'B',
  })
  @Column({
    type: 'enum',
    enum: ['A', 'B', 'C', 'D', 'X'],
    default: 'C',
  })
  @IsEnum(['A', 'B', 'C', 'D', 'X'])
  evidenceLevel: string;

  @ApiProperty({
    description: 'Sources bibliographiques',
    example: 'Vidal, Thériaque, PubMed PMID: 12345678',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  sources?: string;

  @ApiProperty({
    description: 'Date de dernière révision',
    example: '2024-01-01T00:00:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  lastReviewedAt?: Date;

  @ApiProperty({
    description: 'Validé par un pharmacien',
    example: true,
  })
  @Column({ type: 'boolean', default: false })
  isValidated: boolean;

  @ApiProperty({
    description: 'Pharmacien ayant validé l\'interaction',
    type: 'object',
  })
  @ManyToOne(() => 'User')
  validator: any;

  @ApiProperty({
    description: 'Identifiant du validateur',
    example: 'pharmacist-uuid',
  })
  @Column({ nullable: true })
  validatorId?: string;

  @ApiProperty({
    description: 'Date de validation',
    example: '2024-01-01T10:00:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  validationDate?: Date;

  @ApiProperty({
    description: 'Commentaires de validation',
    example: 'Interaction bien documentée dans la littérature',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  validationComments?: string;

  @ApiProperty({
    description: 'Statut actif de l\'interaction',
    example: true,
  })
  @Column({ type: 'boolean', default: true })
  active: boolean;

  @ApiProperty({
    description: 'Interaction bidirectionnelle',
    example: true,
  })
  @Column({ type: 'boolean', default: true })
  isBidirectional: boolean;

  @ApiProperty({
    description: 'Score de risque numérique (1-10)',
    example: 7,
  })
  @Column({ type: 'int', nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  riskScore?: number;

  @ApiProperty({
    description: 'Alternatives thérapeutiques suggérées',
    example: 'Paracétamol au lieu d\'aspirine si possible',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  alternativeTherapies?: string;

  @ApiProperty({
    description: 'Notes internes',
    example: 'Surveiller particulièrement chez les patients > 65 ans',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  internalNotes?: string;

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

  /**
   * Vérifie si l'interaction est critique
   * @returns true si l'interaction est contre-indiquée ou majeure
   */
  isCritical(): boolean {
    return this.severity === InteractionSeverity.CONTRAINDICATED || 
           this.severity === InteractionSeverity.MAJOR;
  }

  /**
   * Vérifie si une surveillance est requise
   * @returns true si une surveillance est recommandée
   */
  requiresMonitoring(): boolean {
    return this.recommendedAction === 'monitor' || 
           this.severity === InteractionSeverity.MODERATE ||
           this.severity === InteractionSeverity.MAJOR;
  }

  /**
   * Calcule le niveau d'alerte à afficher
   * @returns Niveau d'alerte (1-4)
   */
  getAlertLevel(): number {
    switch (this.severity) {
      case InteractionSeverity.CONTRAINDICATED:
        return 4; // Alert maximale
      case InteractionSeverity.MAJOR:
        return 3; // Alert élevée
      case InteractionSeverity.MODERATE:
        return 2; // Alert modérée
      case InteractionSeverity.MINOR:
        return 1; // Alert mineure
      default:
        return 1;
    }
  }

  /**
   * Génère le message d'alerte pour l'utilisateur
   * @returns Message d'alerte formaté
   */
  getAlertMessage(): string {
    const severityText = {
      [InteractionSeverity.MINOR]: 'Interaction mineure',
      [InteractionSeverity.MODERATE]: 'Interaction modérée',
      [InteractionSeverity.MAJOR]: 'Interaction majeure',
      [InteractionSeverity.CONTRAINDICATED]: 'Association contre-indiquée',
    };

    return `${severityText[this.severity]} : ${this.clinicalDescription}`;
  }
}

/**
 * Entité InteractionAlert - Alertes générées pour les interactions détectées
 * 
 * Cette entité gère les alertes générées lors de la prescription
 * ou la délivrance pour les interactions médicamenteuses.
 */
@Entity('interaction_alerts')
@Index(['prescription']) // Index pour recherche par prescription
@Index(['dispensing']) // Index pour recherche par délivrance
@Index(['status']) // Index pour filtrer par statut
export class InteractionAlert {
  @ApiProperty({
    description: 'Identifiant unique de l\'alerte',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Interaction concernée',
    type: 'object',
  })
  @ManyToOne(() => 'DrugInteraction')
  interaction: any;

  @ApiProperty({
    description: 'Identifiant de l\'interaction',
    example: 'interaction-uuid',
  })
  @Column()
  interactionId: string;

  @ApiProperty({
    description: 'Prescription concernée (optionnel)',
    type: 'object',
  })
  @ManyToOne(() => 'Prescription')
  prescription?: any;

  @ApiProperty({
    description: 'Identifiant de la prescription',
    example: 'pres-uuid',
  })
  @Column({ nullable: true })
  prescriptionId?: string;

  @ApiProperty({
    description: 'Délivrance concernée (optionnel)',
    type: 'object',
  })
  @ManyToOne(() => 'Dispensing')
  dispensing?: any;

  @ApiProperty({
    description: 'Identifiant de la délivrance',
    example: 'dispensing-uuid',
  })
  @Column({ nullable: true })
  dispensingId?: string;

  @ApiProperty({
    description: 'Message d\'alerte',
    example: 'Interaction majeure détectée entre Warfarine et Aspirine',
  })
  @Column({ type: 'text' })
  @IsString()
  alertMessage: string;

  @ApiProperty({
    description: 'Statut de l\'alerte',
    enum: ['new', 'acknowledged', 'resolved', 'ignored'],
    example: 'new',
  })
  @Column({
    type: 'enum',
    enum: ['new', 'acknowledged', 'resolved', 'ignored'],
    default: 'new',
  })
  @IsEnum(['new', 'acknowledged', 'resolved', 'ignored'])
  status: string;

  @ApiProperty({
    description: 'Action entreprise',
    example: 'Dose ajustée et surveillance INR programmée',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  actionTaken?: string;

  @ApiProperty({
    description: 'Utilisateur ayant traité l\'alerte',
    type: 'object',
  })
  @ManyToOne(() => 'User')
  handledBy?: any;

  @ApiProperty({
    description: 'Identifiant de l\'utilisateur',
    example: 'user-uuid',
  })
  @Column({ nullable: true })
  handledById?: string;

  @ApiProperty({
    description: 'Date de traitement',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  handledAt?: Date;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:00:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;
}
