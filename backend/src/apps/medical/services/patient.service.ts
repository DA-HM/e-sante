import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { Patient } from '../../libs/database/entities/patient.entity';
import { PatientAllergy } from '../../libs/database/entities/patient-allergy.entity';
import { MedicalHistory } from '../../libs/database/entities/medical-history.entity';
import { User } from '../../libs/database/entities/user.entity';
import { UserRole } from '@e-sante/shared';
import { CreatePatientDto } from '../dto/create-patient.dto';
import { UpdatePatientDto } from '../dto/update-patient.dto';
import { SearchPatientDto } from '../dto/search-patient.dto';

@Injectable()
export class PatientService {
  private readonly logger = new Logger(PatientService.name);

  constructor(
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(PatientAllergy)
    private patientAllergyRepository: Repository<PatientAllergy>,
    @InjectRepository(MedicalHistory)
    private medicalHistoryRepository: Repository<MedicalHistory>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
    @InjectQueue('medical-notifications') private medicalNotificationsQueue: Queue,
  ) {}

  async create(createPatientDto: CreatePatientDto, createdBy: string): Promise<Patient> {
    try {
      this.logger.log(`Création d'un nouveau patient: ${createPatientDto.firstName} ${createPatientDto.lastName}`);

      // Vérifier si le patient existe déjà (email ou téléphone)
      const existingPatient = await this.patientRepository.findOne({
        where: [
          { email: createPatientDto.email },
          { phone: createPatientDto.phone },
        ],
      });

      if (existingPatient) {
        throw new ConflictException('Un patient avec cet email ou ce numéro de téléphone existe déjà');
      }

      // Créer le patient
      const patient = this.patientRepository.create({
        ...createPatientDto,
        id: uuidv4(),
        isActive: true,
        dataProcessingConsent: createPatientDto.dataProcessingConsent || false,
        dataProcessingConsentAt: createPatientDto.dataProcessingConsent ? new Date() : null,
        createdBy,
      });

      const savedPatient = await this.patientRepository.save(patient);

      // Créer les allergies si fournies
      if (createPatientDto.allergies && createPatientDto.allergies.length > 0) {
        for (const allergyData of createPatientDto.allergies) {
          const allergy = this.patientAllergyRepository.create({
            patientId: savedPatient.id,
            allergen: allergyData.allergen,
            severity: allergyData.severity,
            reaction: allergyData.reaction,
            notes: allergyData.notes,
            diagnosedAt: allergyData.diagnosedAt ? new Date(allergyData.diagnosedAt) : null,
            diagnosedBy: allergyData.diagnosedBy,
            createdBy,
          });
          await this.patientAllergyRepository.save(allergy);
        }
      }

      // Créer l'historique médical si fourni
      if (createPatientDto.medicalHistory && createPatientDto.medicalHistory.length > 0) {
        for (const historyData of createPatientDto.medicalHistory) {
          const medicalHistory = this.medicalHistoryRepository.create({
            patientId: savedPatient.id,
            condition: historyData.condition,
            diagnosisDate: historyData.diagnosisDate ? new Date(historyData.diagnosisDate) : null,
            status: historyData.status || 'ACTIVE',
            notes: historyData.notes,
            treatment: historyData.treatment,
            medications: historyData.medications,
            severity: historyData.severity,
            chronic: historyData.chronic || false,
            createdBy,
          });
          await this.medicalHistoryRepository.save(medicalHistory);
        }
      }

      // Envoyer une notification de création
      await this.medicalNotificationsQueue.add('patient-created', {
        patientId: savedPatient.id,
        firstName: savedPatient.firstName,
        lastName: savedPatient.lastName,
        email: savedPatient.email,
        phone: savedPatient.phone,
        createdBy,
        createdAt: savedPatient.createdAt,
      });

      this.logger.log(`Patient créé avec succès: ${savedPatient.id}`);
      return savedPatient;
    } catch (error) {
      this.logger.error(`Erreur lors de la création du patient: ${error.message}`);
      throw error;
    }
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    search?: string;
    minAge?: number;
    maxAge?: number;
    gender?: string;
    bloodType?: string;
    isActive?: boolean;
  }): Promise<{
    patients: Patient[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const {
        page = 1,
        limit = 20,
        search,
        minAge,
        maxAge,
        gender,
        bloodType,
        isActive = true,
      } = params;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Construction des conditions de recherche
      if (search) {
        where.firstName = Like(`%${search}%`);
      }

      if (minAge !== undefined || maxAge !== undefined) {
        const currentDate = new Date();
        let minDate: Date;
        let maxDate: Date;

        if (minAge !== undefined) {
          maxDate = new Date();
          maxDate.setFullYear(currentDate.getFullYear() - minAge);
          maxDate.setMonth(currentDate.getMonth());
          maxDate.setDate(currentDate.getDate());
        }

        if (maxAge !== undefined) {
          minDate = new Date();
          minDate.setFullYear(currentDate.getFullYear() - maxAge);
          minDate.setMonth(currentDate.getMonth());
          minDate.setDate(currentDate.getDate());
        }

        if (minDate && maxDate) {
          where.dateOfBirth = Between(minDate, maxDate);
        } else if (minDate) {
          where.dateOfBirth = LessThan(minDate);
        } else if (maxDate) {
          where.dateOfBirth = MoreThan(maxDate);
        }
      }

      if (gender) {
        where.gender = gender;
      }

      if (bloodType) {
        where.bloodType = bloodType;
      }

      if (isActive !== undefined) {
        where.isActive = isActive;
      }

      const [patients, total] = await this.patientRepository.findAndCount({
        where,
        relations: ['allergies', 'medicalHistory'],
        order: {
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        patients,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération des patients: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string, userId?: string): Promise<Patient> {
    try {
      const patient = await this.patientRepository.findOne({
        where: { id, isActive: true },
        relations: [
          'allergies',
          'medicalHistory',
          'user',
          'appointments',
          'prescriptions',
          'labResults',
          'files',
        ],
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier les permissions si userId est fourni
      if (userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
          throw new NotFoundException('Utilisateur non trouvé');
        }

        // Vérifier si l'utilisateur a le droit d'accéder à ce patient
        if (!this.canAccessPatient(user, patient)) {
          throw new BadRequestException('Accès non autorisé à ce patient');
        }
      }

      return patient;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération du patient ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, updatedBy: string): Promise<Patient> {
    try {
      this.logger.log(`Mise à jour du patient ${id}`);

      const patient = await this.findById(id);
      
      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'firstName',
        'lastName',
        'phone',
        'email',
        'address',
        'emergencyContactName',
        'emergencyContactPhone',
        'emergencyContactRelation',
        'profession',
        'maritalStatus',
        'preferredLanguage',
        'timezone',
        'avatar',
        'profilePicture',
        'notificationPreferences',
        'notes',
        'riskIndicator',
      ];

      const updateData: any = {};
      
      for (const field of allowedUpdates) {
        if (updatePatientDto[field] !== undefined) {
          updateData[field] = updatePatientDto[field];
        }
      }

      updateData.updatedBy = updatedBy;
      updateData.updatedAt = new Date();

      await this.patientRepository.update(id, updateData);

      const updatedPatient = await this.findById(id);

      // Envoyer une notification de mise à jour
      await this.medicalNotificationsQueue.add('patient-updated', {
        patientId: id,
        firstName: updatedPatient.firstName,
        lastName: updatedPatient.lastName,
        updatedFields: Object.keys(updateData),
        updatedBy,
        updatedAt: new Date(),
      });

      this.logger.log(`Patient ${id} mis à jour avec succès`);
      return updatedPatient;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du patient ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression du patient ${id}`);

      const patient = await this.findById(id);
      
      // Soft delete (marquer comme inactif au lieu de supprimer)
      await this.patientRepository.update(id, {
        isActive: false,
        deletedAt: new Date(),
        deletedBy,
      });

      // Envoyer une notification de suppression
      await this.medicalNotificationsQueue.add('patient-deleted', {
        patientId: id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        deletedBy,
        deletedAt: new Date(),
      });

      this.logger.log(`Patient ${id} supprimé avec succès`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression du patient ${id}: ${error.message}`);
      throw error;
    }
  }

  async advancedSearch(searchDto: SearchPatientDto, userId?: string): Promise<any> {
    try {
      this.logger.log(`Recherche avancée de patients`);

      const { query, filters, sortBy, sortOrder, page = 1, limit = 20 } = searchDto;

      const user = userId ? await this.userRepository.findOne({ where: { id: userId } }) : null;

      const where: any = {};

      // Construction de la requête de recherche
      if (query) {
        where.$or = [
          { firstName: Like(`%${query}%`) },
          { lastName: Like(`%${query}%`) },
          { email: Like(`%${query}%`) },
          { phone: Like(`%${query}%`) },
          { nationalId: Like(`%${query}%`) },
        ];
      }

      // Application des filtres
      if (filters) {
        if (filters.ageRange) {
          const currentDate = new Date();
          const minDate = new Date();
          const maxDate = new Date();
          
          minDate.setFullYear(currentDate.getFullYear() - filters.ageRange.max);
          maxDate.setFullYear(currentDate.getFullYear() - filters.ageRange.min);
          
          where.dateOfBirth = Between(maxDate, minDate);
        }

        if (filters.gender) {
          where.gender = filters.gender;
        }

        if (filters.bloodType) {
          where.bloodType = filters.bloodType;
        }

        if (filters.hasAllergies) {
          // Recherche des patients avec allergies
          // Nécessite une requête plus complexe avec jointure
        }

        if (filters.hasChronicConditions) {
          // Recherche des patients avec conditions chroniques
          // Nécessite une requête plus complexe avec jointure
        }

        if (filters.riskIndicator) {
          where.riskIndicator = filters.riskIndicator;
        }

        if (filters.lastVisitAfter) {
          // Recherche basée sur la dernière visite
          // Nécessite une jointure avec la table des rendez-vous
        }

        if (filters.createdAfter) {
          where.createdAt = MoreThan(new Date(filters.createdAfter));
        }
      }

      // Vérifier les permissions de recherche
      if (user && !this.canSearchPatients(user)) {
        // Limiter les résultats selon les permissions
        where.createdBy = user.id;
      }

      const order: any = {};
      if (sortBy) {
        order[sortBy] = sortOrder || 'ASC';
      } else {
        order.createdAt = 'DESC';
      }

      const skip = (page - 1) * limit;

      const [patients, total] = await this.patientRepository.findAndCount({
        where,
        relations: ['allergies', 'medicalHistory'],
        order,
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        patients,
        total,
        page,
        limit,
        totalPages,
        query,
        filters,
        sortBy,
        sortOrder,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche avancée: ${error.message}`);
      throw error;
    }
  }

  async getStatistics(patientId: string, period: string = '1Y'): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques pour le patient ${patientId}`);

      const patient = await this.findById(patientId);
      const now = new Date();
      
      // Calculer la période
      let startDate: Date;
      switch (period) {
        case '1M':
          startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;
        case '3M':
          startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
          break;
        case '6M':
          startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
          break;
        case '1Y':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      }

      // Statistiques de base
      const stats = {
        patientInfo: {
          id: patient.id,
          firstName: patient.firstName,
          lastName: patient.lastName,
          age: patient.age,
          gender: patient.gender,
          bloodType: patient.formattedBloodType,
          riskIndicator: patient.riskIndicator,
          registrationDate: patient.createdAt,
        },
        period: {
          startDate: startDate.toISOString(),
          endDate: now.toISOString(),
          type: period,
        },
        appointments: {
          total: 0,
          completed: 0,
          cancelled: 0,
          upcoming: 0,
          noShow: 0,
        },
        prescriptions: {
          total: 0,
          active: 0,
          expired: 0,
          totalMedications: 0,
        },
        labResults: {
          total: 0,
          normal: 0,
          abnormal: 0,
          critical: 0,
        },
        medicalHistory: {
          totalConditions: 0,
          chronicConditions: 0,
          allergies: 0,
          lastUpdated: null,
        },
        visits: {
          totalVisits: 0,
          averageVisitsPerMonth: 0,
          lastVisitDate: null,
          daysSinceLastVisit: null,
        },
      };

      // Calculer les statistiques (requêtes complexes avec jointures)
      // Pour l'instant, retourner les statistiques de base
      
      return stats;
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques: ${error.message}`);
      throw error;
    }
  }

  async exportData(patientId: string, options: {
    format: string;
    include: string[];
    userId: string;
  }): Promise<any> {
    try {
      this.logger.log(`Export des données du patient ${patientId}`);

      const patient = await this.findById(patientId);
      const user = await this.userRepository.findOne({ where: { id: options.userId } });

      // Vérifier les permissions d'export
      if (!this.canExportPatientData(user, patient)) {
        throw new BadRequestException('Accès non autorisé pour exporter les données de ce patient');
      }

      const exportData = {
        patient: this.sanitizePatientData(patient, options.include),
        exportedAt: new Date().toISOString(),
        exportedBy: options.userId,
        format: options.format,
        version: '1.0',
      };

      // Générer le fichier d'export
      const filename = `patient_${patient.id}_${Date.now()}.${options.format.toLowerCase()}`;
      const downloadUrl = await this.generateExportFile(exportData, filename, options.format);

      return {
        message: 'Export généré avec succès',
        downloadUrl,
        format: options.format,
        size: exportData.toString().length,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 heures
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l'export des données: ${error.message}`);
      throw error;
    }
  }

  async merge(primaryPatientId: string, duplicatePatientId: string, options: {
    keepPrimaryContact: boolean;
    mergeMedicalHistory: boolean;
    mergeAllergies: boolean;
    mergeVitalSigns: boolean;
  }, userId: string): Promise<Patient> {
    try {
      this.logger.log(`Fusion des patients ${primaryPatientId} et ${duplicatePatientId}`);

      const primaryPatient = await this.findById(primaryPatientId);
      const duplicatePatient = await this.findById(duplicatePatientId);
      const user = await this.userRepository.findOne({ where: { id: userId } });

      // Vérifier les permissions de fusion
      if (!this.canMergePatients(user)) {
        throw new BadRequestException('Accès non autorisé pour fusionner les patients');
      }

      // Logique de fusion
      const mergedData: any = {
        ...primaryPatient,
        updatedBy: userId,
        updatedAt: new Date(),
      };

      // Conserver le contact principal si demandé
      if (!options.keepPrimaryContact) {
        mergedData.email = duplicatePatient.email || primaryPatient.email;
        mergedData.phone = duplicatePatient.phone || primaryPatient.phone;
        mergedData.emergencyContactName = duplicatePatient.emergencyContactName || primaryPatient.emergencyContactName;
        mergedData.emergencyContactPhone = duplicatePatient.emergencyContactPhone || primaryPatient.emergencyContactPhone;
      }

      // Fusionner l'historique médical
      if (options.mergeMedicalHistory && duplicatePatient.medicalHistory) {
        // Logique de fusion des historiques médicaux
        const mergedHistory = [...primaryPatient.medicalHistory, ...duplicatePatient.medicalHistory];
        mergedData.medicalHistory = this.deduplicateMedicalHistory(mergedHistory);
      }

      // Fusionner les allergies
      if (options.mergeAllergies && duplicatePatient.allergies) {
        // Logique de fusion des allergies
        const mergedAllergies = [...primaryPatient.allergies, ...duplicatePatient.allergies];
        mergedData.allergies = this.deduplicateAllergies(mergedAllergies);
      }

      // Mettre à jour le patient principal
      await this.patientRepository.update(primaryPatientId, mergedData);

      // Marquer le patient dupliqué comme inactif
      await this.patientRepository.update(duplicatePatientId, {
        isActive: false,
        mergedInto: primaryPatientId,
        mergedAt: new Date(),
        mergedBy: userId,
      });

      const mergedPatient = await this.findById(primaryPatientId);

      // Envoyer une notification de fusion
      await this.medicalNotificationsQueue.add('patients-merged', {
        primaryPatientId,
        duplicatePatientId,
        mergedBy: userId,
        mergedAt: new Date(),
        options,
      });

      this.logger.log(`Patients fusionnés avec succès: ${primaryPatientId} + ${duplicatePatientId}`);
      return mergedPatient;
    } catch (error) {
      this.logger.error(`Erreur lors de la fusion des patients: ${error.message}`);
      throw error;
    }
  }

  private canAccessPatient(user: User, patient: Patient): boolean {
    // Le patient peut accéder à ses propres données
    if (user.role === UserRole.PATIENT && patient.userId === user.id) {
      return true;
    }

    // Les professionnels de santé peuvent accéder aux patients de leur centre
    if (user.healthCenterId && patient.user?.healthCenterId === user.healthCenterId) {
      return true;
    }

    // Les administrateurs peuvent accéder à tous les patients
    if (user.role === UserRole.ADMIN_CENTRE || user.role === UserRole.SUPER_ADMIN) {
      return true;
    }

    return false;
  }

  private canSearchPatients(user: User): boolean {
    return [
      UserRole.MEDICIN,
      UserRole.PHARMACIEN,
      UserRole.LABORANTIN,
      UserRole.ADMIN_CENTRE,
      UserRole.SUPER_ADMIN,
    ].includes(user.role);
  }

  private canExportPatientData(user: User, patient: Patient): boolean {
    // Le patient peut exporter ses propres données
    if (user.role === UserRole.PATIENT && patient.userId === user.id) {
      return true;
    }

    // Les professionnels de santé peuvent exporter les données des patients de leur centre
    if (user.healthCenterId && patient.user?.healthCenterId === user.healthCenterId) {
      return true;
    }

    // Les administrateurs peuvent exporter toutes les données
    if (user.role === UserRole.ADMIN_CENTRE || user.role === UserRole.SUPER_ADMIN) {
      return true;
    }

    return false;
  }

  private canMergePatients(user: User): boolean {
    return [
      UserRole.MEDICIN,
      UserRole.ADMIN_CENTRE,
      UserRole.SUPER_ADMIN,
    ].includes(user.role);
  }

  private sanitizePatientData(patient: Patient, include: string[]): any {
    const sanitized: any = {
      id: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email,
      phone: patient.phone,
      dateOfBirth: patient.dateOfBirth,
      gender: patient.gender,
      bloodType: patient.bloodType,
      createdAt: patient.createdAt,
    };

    if (include.includes('address')) {
      sanitized.address = patient.address;
    }

    if (include.includes('emergencyContact')) {
      sanitized.emergencyContactName = patient.emergencyContactName;
      sanitized.emergencyContactPhone = patient.emergencyContactPhone;
      sanitized.emergencyContactRelation = patient.emergencyContactRelation;
    }

    if (include.includes('medical-history')) {
      sanitized.medicalHistory = patient.medicalHistory;
    }

    if (include.includes('allergies')) {
      sanitized.allergies = patient.allergies;
    }

    if (include.includes('vital-signs')) {
      // Nécessite une jointure avec la table des signes vitaux
      sanitized.vitalSigns = [];
    }

    return sanitized;
  }

  private deduplicateMedicalHistory(history: MedicalHistory[]): MedicalHistory[] {
    const seen = new Set();
    return history.filter(item => {
      const key = `${item.condition}_${item.diagnosisDate}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private deduplicateAllergies(allergies: PatientAllergy[]): PatientAllergy[] {
    const seen = new Set();
    return allergies.filter(item => {
      const key = `${item.allergen}_${item.severity}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private async generateExportFile(data: any, filename: string, format: string): Promise<string> {
    // Implémenter la génération de fichiers (PDF, Excel, CSV)
    // Pour l'instant, retourner une URL factice
    const baseUrl = this.configService.get<string>('app.apiUrl');
    return `${baseUrl}/exports/${filename}`;
  }
}
