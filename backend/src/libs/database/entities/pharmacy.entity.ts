import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsNumber, IsBoolean } from 'class-validator';

import { User } from './user.entity';
import { Prescription } from './prescription.entity';
import { FileUpload } from './file-upload.entity';

/**
 * Entité représentant une pharmacie
 * Cette entité gère les pharmacies et leurs opérations
 */
@Entity('pharmacies')
export class Pharmacy {
  @ApiProperty({
    description: 'ID unique de la pharmacie',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Nom de la pharmacie',
    example: 'Pharmacie Centrale de Niamey',
    maxLength: 200,
  })
  @Column({ name: 'name', type: 'varchar', length: 200 })
  name: string;

  @ApiProperty({
    description: 'Code d\'identification',
    example: 'PHN-001',
    maxLength: 20,
  })
  @Column({ name: 'code', type: 'varchar', length: 20, unique: true })
  code: string;

  @ApiProperty({
    description: 'Type de pharmacie',
    enum: ['HOSPITAL', 'COMMUNITY', 'RETAIL', 'WHOLESALE', 'ONLINE', 'SPECIALIZED'],
    example: 'HOSPITAL',
  })
  @Column({ 
    name: 'type', 
    type: 'enum', 
    enum: ['HOSPITAL', 'COMMUNITY', 'RETAIL', 'WHOLESALE', 'ONLINE', 'SPECIALIZED'],
  })
  type: 'HOSPITAL' | 'COMMUNITY' | 'RETAIL' | 'WHOLESALE' | 'ONLINE' | 'SPECIALIZED';

  @ApiProperty({
    description: 'Statut de la pharmacie',
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'],
    default: 'ACTIVE',
    example: 'ACTIVE',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'CLOSED'],
    default: 'ACTIVE',
  })
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CLOSED';

  @ApiProperty({
    description: 'Adresse',
    maxLength: 500,
  })
  @Column({ name: 'address', type: 'varchar', length: 500 })
  address: string;

  @ApiProperty({
    description: 'Ville',
    maxLength: 100,
  })
  @Column({ name: 'city', type: 'varchar', length: 100 })
  city: string;

  @ApiProperty({
    description: 'Région/État',
    maxLength: 100,
  })
  @Column({ name: 'state', type: 'varchar', length: 100 })
  state: string;

  @ApiProperty({
    description: 'Code postal',
    maxLength: 20,
  })
  @Column({ name: 'postal_code', type: 'varchar', length: 20, nullable: true })
  postalCode?: string;

  @ApiProperty({
    description: 'Pays',
    maxLength: 100,
  })
  @Column({ name: 'country', type: 'varchar', length: 100 })
  country: string;

  @ApiProperty({
    description: 'Téléphone principal',
    maxLength: 20,
  })
  @Column({ name: 'phone', type: 'varchar', length: 20 })
  phone: string;

  @ApiProperty({
    description: 'Téléphone secondaire',
    maxLength: 20,
  })
  @Column({ name: 'phone_secondary', type: 'varchar', length: 20, nullable: true })
  phoneSecondary?: string;

  @ApiProperty({
    description: 'Email',
    maxLength: 255,
  })
  @Column({ name: 'email', type: 'varchar', length: 255, nullable: true })
  email?: string;

  @ApiProperty({
    description: 'Site web',
    maxLength: 255,
  })
  @Column({ name: 'website', type: 'varchar', length: 255, nullable: true })
  website?: string;

  @ApiProperty({
    description: 'Coordonnées GPS - Latitude',
  })
  @Column({ name: 'latitude', type: 'decimal', precision: 10, scale: 8, nullable: true })
  latitude?: number;

  @ApiProperty({
    description: 'Coordonnées GPS - Longitude',
  })
  @Column({ name: 'longitude', type: 'decimal', precision: 11, scale: 8, nullable: true })
  longitude?: number;

  @ApiProperty({
    description: 'ID du pharmacien responsable',
  })
  @Column({ name: 'pharmacist_id', type: 'uuid', nullable: true })
  pharmacistId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'pharmacist_id' })
  pharmacist?: User;

  @ApiProperty({
    description: 'ID du gérant',
  })
  @Column({ name: 'manager_id', type: 'uuid', nullable: true })
  managerId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager?: User;

  @ApiProperty({
    description: 'Numéro de licence',
    maxLength: 100,
  })
  @Column({ name: 'license_number', type: 'varchar', length: 100, nullable: true })
  licenseNumber?: string;

  @ApiProperty({
    description: 'Date d\'expiration de la licence',
  })
  @Column({ name: 'license_expiry', type: 'timestamp', nullable: true })
  licenseExpiry?: Date;

  @ApiProperty({
    description: 'Heures d\'ouverture',
    maxLength: 500,
  })
  @Column({ name: 'opening_hours', type: 'text', nullable: true })
  openingHours?: string;

  @ApiProperty({
    description: 'Services disponibles',
    type: [String],
  })
  @Column({ 
    name: 'services', 
    type: 'json', 
    nullable: true,
  })
  services?: string[];

  @ApiProperty({
    description: 'Spécialités',
    type: [String],
  })
  @Column({ 
    name: 'specialties', 
    type: 'json', 
    nullable: true,
  })
  specialties?: string[];

  @ApiProperty({
    description: 'Indicateur de livraison à domicile',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'home_delivery', 
    type: 'boolean', 
    default: false,
  })
  homeDelivery: boolean;

  @ApiProperty({
    description: 'Zone de livraison',
    maxLength: 500,
  })
  @Column({ name: 'delivery_area', type: 'text', nullable: true })
  deliveryArea?: string;

  @ApiProperty({
    description: 'Frais de livraison',
  })
  @Column({ name: 'delivery_fee', type: 'decimal', precision: 8, scale: 2, nullable: true })
  deliveryFee?: number;

  @ApiProperty({
    description: 'Indicateur d\'urgence 24/7',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'emergency_24_7', 
    type: 'boolean', 
    default: false,
  })
  emergency247: boolean;

  @ApiProperty({
    description: 'Numéro d\'urgence',
    maxLength: 20,
  })
  @Column({ name: 'emergency_phone', type: 'varchar', length: 20, nullable: true })
  emergencyPhone?: string;

  @ApiProperty({
    description: 'Indicateur d\'acceptation d\'assurances',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'accepts_insurance', 
    type: 'boolean', 
    default: false,
  })
  acceptsInsurance: boolean;

  @ApiProperty({
    description: 'Assurances acceptées',
    type: [String],
  })
  @Column({ 
    name: 'accepted_insurances', 
    type: 'json', 
    nullable: true,
  })
  acceptedInsurances?: string[];

  @ApiProperty({
    description: 'Moyens de paiement acceptés',
    type: [String],
  })
  @Column({ 
    name: 'payment_methods', 
    type: 'json', 
    nullable: true,
  })
  paymentMethods?: string[];

  @ApiProperty({
    description: 'Capacité de stock',
  })
  @Column({ name: 'storage_capacity', type: 'int', nullable: true })
  storageCapacity?: number;

  @ApiProperty({
    description: 'Indicateur de contrôle de température',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'temperature_control', 
    type: 'boolean', 
    default: false,
  })
  temperatureControl: boolean;

  @ApiProperty({
    description: 'Température de conservation',
    example: 4.0,
  })
  @Column({ name: 'storage_temperature', type: 'decimal', precision: 5, scale: 2, nullable: true })
  storageTemperature?: number;

  @ApiProperty({
    description: 'Indicateur de système informatisé',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'has_computerized_system', 
    type: 'boolean', 
    default: false,
  })
  hasComputerizedSystem: boolean;

  @ApiProperty({
    description: 'Type de système informatisé',
    maxLength: 100,
  })
  @Column({ name: 'system_type', type: 'varchar', length: 100, nullable: true })
  systemType?: string;

  @ApiProperty({
    description: 'Indicateur de certification',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_certified', 
    type: 'boolean', 
    default: false,
  })
  isCertified: boolean;

  @ApiProperty({
    description: 'Type de certification',
    maxLength: 100,
  })
  @Column({ name: 'certification_type', type: 'varchar', length: 100, nullable: true })
  certificationType?: string;

  @ApiProperty({
    description: 'Date de certification',
  })
  @Column({ name: 'certification_date', type: 'timestamp', nullable: true })
  certificationDate?: Date;

  @ApiProperty({
    description: 'Notes',
    maxLength: 1000,
  })
  @Column({ name: 'notes', type: 'text', nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé la pharmacie',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour la pharmacie',
  })
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updater?: User;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de mise à jour',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => Prescription, prescription => prescription.pharmacy)
  prescriptions: Prescription[];

  @OneToMany(() => FileUpload, file => file.pharmacy)
  files: FileUpload[];

  // Propriétés virtuelles
  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Active',
  })
  get formattedStatus(): string {
    const statusMap = {
      'ACTIVE': 'Active',
      'INACTIVE': 'Inactive',
      'SUSPENDED': 'Suspendue',
      'CLOSED': 'Fermée',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Type formaté',
    required: false,
    example: 'Hôpital',
  })
  get formattedType(): string {
    const typeMap = {
      'HOSPITAL': 'Hôpital',
      'COMMUNITY': 'Communautaire',
      'RETAIL': 'Détail',
      'WHOLESALE': 'Gros',
      'ONLINE': 'En ligne',
      'SPECIALIZED': 'Spécialisée',
    };
    return typeMap[this.type] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Adresse complète',
    required: false,
    example: '123 Rue Principale, Niamey, Niger',
  })
  get fullAddress(): string {
    return `${this.address}, ${this.city}, ${this.state}, ${this.country}`;
  }

  @ApiProperty({
    description: 'Indique si la pharmacie est ouverte',
    example: true,
  })
  get isOpen(): boolean {
    // Logique pour vérifier si la pharmacie est ouverte
    // Basée sur les heures d'ouverture actuelles
    return this.status === 'ACTIVE';
  }

  @ApiProperty({
    description: 'Indique si la licence est valide',
    example: true,
  })
  get hasValidLicense(): boolean {
    if (!this.licenseExpiry) return false;
    return new Date() < this.licenseExpiry;
  }

  @ApiProperty({
    description: 'Indique si la certification est valide',
    example: true,
  })
  get hasValidCertification(): boolean {
    if (!this.certificationDate) return false;
    // La certification est valide pour 3 ans
    const expiryDate = new Date(this.certificationDate.getTime() + 3 * 365 * 24 * 60 * 60 * 1000);
    return new Date() < expiryDate;
  }

  @ApiProperty({
    description: 'Indique si la pharmacie est complète',
    example: true,
  })
  get isComplete(): boolean {
    return !!(
      this.name &&
      this.code &&
      this.address &&
      this.city &&
      this.state &&
      this.country &&
      this.phone &&
      this.pharmacistId
    );
  }

  // Méthodes utilitaires
  canAcceptPrescription(): boolean {
    return this.status === 'ACTIVE' && this.hasValidLicense;
  }

  canDeliverHome(): boolean {
    return this.homeDelivery && !!this.deliveryArea;
  }

  acceptsPaymentMethod(method: string): boolean {
    return this.paymentMethods?.includes(method) || false;
  }

  acceptsInsurance(insurance: string): boolean {
    return this.acceptsInsurance && this.acceptedInsurances?.includes(insurance);
  }

  hasService(service: string): boolean {
    return this.services?.includes(service) || false;
  }

  hasSpecialty(specialty: string): boolean {
    return this.specialties?.includes(specialty) || false;
  }

  isWithinDeliveryArea(address: string): boolean {
    // Logique pour vérifier si l'adresse est dans la zone de livraison
    return this.deliveryArea?.toLowerCase().includes(address.toLowerCase()) || false;
  }

  getDeliveryCost(distance?: number): number {
    if (!this.homeDelivery || !this.deliveryFee) return 0;
    
    if (distance && distance > 10) {
      // Frais supplémentaires pour les livraisons lointaines
      return this.deliveryFee + (distance - 10) * 100;
    }
    
    return this.deliveryFee;
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.name || this.name.trim().length === 0) {
      errors.push('Le nom de la pharmacie est requis');
    }

    if (!this.code || this.code.trim().length === 0) {
      errors.push('Le code de la pharmacie est requis');
    }

    if (!this.type) {
      errors.push('Le type de pharmacie est requis');
    }

    if (!this.address || this.address.trim().length === 0) {
      errors.push('L\'adresse est requise');
    }

    if (!this.city || this.city.trim().length === 0) {
      errors.push('La ville est requise');
    }

    if (!this.state || this.state.trim().length === 0) {
      errors.push('L\'état/région est requis');
    }

    if (!this.country || this.country.trim().length === 0) {
      errors.push('Le pays est requis');
    }

    if (!this.phone || this.phone.trim().length === 0) {
      errors.push('Le téléphone est requis');
    }

    if (this.email && !this.isValidEmail(this.email)) {
      errors.push('L\'email n\'est pas valide');
    }

    if (this.website && !this.isValidUrl(this.website)) {
      errors.push('Le site web n\'est pas valide');
    }

    if (this.latitude && (this.latitude < -90 || this.latitude > 90)) {
      errors.push('La latitude doit être entre -90 et 90');
    }

    if (this.longitude && (this.longitude < -180 || this.longitude > 180)) {
      errors.push('La longitude doit être entre -180 et 180');
    }

    if (this.deliveryFee && this.deliveryFee < 0) {
      errors.push('Les frais de livraison ne peuvent pas être négatifs');
    }

    if (this.storageCapacity && this.storageCapacity <= 0) {
      errors.push('La capacité de stockage doit être positive');
    }

    if (this.storageTemperature && (this.storageTemperature < -20 || this.storageTemperature > 50)) {
      errors.push('La température de stockage doit être entre -20°C et 50°C');
    }

    return errors;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Sérialisation
  toJSON(): Partial<Pharmacy> {
    const { 
      creator, 
      updater, 
      pharmacist,
      manager,
      prescriptions,
      files,
      ...rest 
    } = this;
    
    return {
      ...rest,
      creator: creator ? {
        id: creator.id,
        firstName: creator.firstName,
        lastName: creator.lastName,
        email: creator.email,
      } : null,
      updater: updater ? {
        id: updater.id,
        firstName: updater.firstName,
        lastName: updater.lastName,
        email: updater.email,
      } : null,
      pharmacist: pharmacist ? {
        id: pharmacist.id,
        firstName: pharmacist.firstName,
        lastName: pharmacist.lastName,
        email: pharmacist.email,
        phone: pharmacist.phone,
      } : null,
      manager: manager ? {
        id: manager.id,
        firstName: manager.firstName,
        lastName: manager.lastName,
        email: manager.email,
        phone: manager.phone,
      } : null,
    };
  }

  // Méthodes de recherche statiques
  static findByCity(city: string): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByType(type: string): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByStatus(status: string): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findNearby(latitude: number, longitude: number, radius: number): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche géospatiale
    return Promise.resolve([]);
  }

  static findWithHomeDelivery(): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findWithEmergency247(): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findAcceptingInsurance(insurance: string): Promise<Pharmacy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(pharmacies: Pharmacy[]): any[] {
    return pharmacies.map(pharmacy => ({
      id: pharmacy.id,
      name: pharmacy.name,
      code: pharmacy.code,
      type: pharmacy.type,
      status: pharmacy.status,
      address: pharmacy.address,
      city: pharmacy.city,
      state: pharmacy.state,
      country: pharmacy.country,
      phone: pharmacy.phone,
      phoneSecondary: pharmacy.phoneSecondary,
      email: pharmacy.email,
      website: pharmacy.website,
      latitude: pharmacy.latitude,
      longitude: pharmacy.longitude,
      openingHours: pharmacy.openingHours,
      services: pharmacy.services,
      specialties: pharmacy.specialties,
      homeDelivery: pharmacy.homeDelivery,
      deliveryArea: pharmacy.deliveryArea,
      deliveryFee: pharmacy.deliveryFee,
      emergency247: pharmacy.emergency247,
      emergencyPhone: pharmacy.emergencyPhone,
      acceptsInsurance: pharmacy.acceptsInsurance,
      acceptedInsurances: pharmacy.acceptedInsurances,
      paymentMethods: pharmacy.paymentMethods,
      storageCapacity: pharmacy.storageCapacity,
      temperatureControl: pharmacy.temperatureControl,
      storageTemperature: pharmacy.storageTemperature,
      hasComputerizedSystem: pharmacy.hasComputerizedSystem,
      systemType: pharmacy.systemType,
      isCertified: pharmacy.isCertified,
      certificationType: pharmacy.certificationType,
      certificationDate: pharmacy.certificationDate,
      notes: pharmacy.notes,
      createdAt: pharmacy.createdAt,
    }));
  }

  static fromImportFormat(data: any): Pharmacy {
    const pharmacy = new Pharmacy();
    pharmacy.name = data.name;
    pharmacy.code = data.code;
    pharmacy.type = data.type;
    pharmacy.status = data.status || 'ACTIVE';
    pharmacy.address = data.address;
    pharmacy.city = data.city;
    pharmacy.state = data.state;
    pharmacy.country = data.country;
    pharmacy.phone = data.phone;
    pharmacy.phoneSecondary = data.phoneSecondary;
    pharmacy.email = data.email;
    pharmacy.website = data.website;
    pharmacy.latitude = data.latitude;
    pharmacy.longitude = data.longitude;
    pharmacy.openingHours = data.openingHours;
    pharmacy.services = data.services || [];
    pharmacy.specialties = data.specialties || [];
    pharmacy.homeDelivery = data.homeDelivery || false;
    pharmacy.deliveryArea = data.deliveryArea;
    pharmacy.deliveryFee = data.deliveryFee;
    pharmacy.emergency247 = data.emergency247 || false;
    pharmacy.emergencyPhone = data.emergencyPhone;
    pharmacy.acceptsInsurance = data.acceptsInsurance || false;
    pharmacy.acceptedInsurances = data.acceptedInsurances || [];
    pharmacy.paymentMethods = data.paymentMethods || [];
    pharmacy.storageCapacity = data.storageCapacity;
    pharmacy.temperatureControl = data.temperatureControl || false;
    pharmacy.storageTemperature = data.storageTemperature;
    pharmacy.hasComputerizedSystem = data.hasComputerizedSystem || false;
    pharmacy.systemType = data.systemType;
    pharmacy.isCertified = data.isCertified || false;
    pharmacy.certificationType = data.certificationType;
    pharmacy.certificationDate = data.certificationDate ? new Date(data.certificationDate) : null;
    pharmacy.notes = data.notes;
    return pharmacy;
  }
}
