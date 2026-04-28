import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { PatientAllergy } from '../../libs/database/entities/patient-allergy.entity';
import { Patient } from '../../libs/database/entities/patient.entity';
import { User } from '../../libs/database/entities/user.entity';
import { UserRole } from '@e-sante/shared';

@Injectable()
export class AllergyService {
  private readonly logger = new Logger(AllergyService.name);

  constructor(
    @InjectRepository(PatientAllergy)
    private patientAllergyRepository: Repository<PatientAllergy>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
    @InjectQueue('medical-notifications') private medicalNotificationsQueue: Queue,
  ) {}

  async create(allergyData: {
    patientId: string;
    allergen: string;
    severity: 'MILD' | 'MODERATE' | 'SEVERE';
    reaction: string;
    notes?: string;
    diagnosedAt?: Date;
    diagnosedBy?: string;
    diagnosisType?: 'CLINICAL' | 'LAB_TEST' | 'SKIN_TEST' | 'BLOOD_TEST';
    createdBy: string;
  }): Promise<PatientAllergy> {
    try {
      this.logger.log(`Création d'une allergie pour le patient: ${allergyData.patientId}`);

      // Vérifier si le patient existe
      const patient = await this.patientRepository.findOne({
        where: { id: allergyData.patientId, isActive: true },
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier si l'allergie existe déjà pour ce patient
      const existingAllergy = await this.patientAllergyRepository.findOne({
        where: {
          patientId: allergyData.patientId,
          allergen: allergyData.allergen.trim().toLowerCase(),
          status: 'ACTIVE',
        },
      });

      if (existingAllergy) {
        throw new ConflictException('Cette allergie existe déjà pour ce patient');
      }

      // Créer l'allergie
      const allergy = this.patientAllergyRepository.create({
        id: uuidv4(),
        patientId: allergyData.patientId,
        allergen: allergyData.allergen.trim(),
        severity: allergyData.severity,
        reaction: allergyData.reaction.trim(),
        notes: allergyData.notes?.trim(),
        diagnosedAt: allergyData.diagnosedAt,
        diagnosedBy: allergyData.diagnosedBy?.trim(),
        diagnosisType: allergyData.diagnosisType || 'CLINICAL',
        status: 'ACTIVE',
        requiresEpinephrine: allergyData.severity === 'SEVERE',
        createdBy: allergyData.createdBy,
      });

      const savedAllergy = await this.patientAllergyRepository.save(allergy);

      // Mettre à jour l'indicateur de risque du patient si nécessaire
      await this.updatePatientRiskIndicator(allergyData.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('allergy-created', {
        allergyId: savedAllergy.id,
        patientId: allergyData.patientId,
        allergen: savedAllergy.allergen,
        severity: savedAllergy.severity,
        createdBy: allergyData.createdBy,
        createdAt: savedAllergy.createdAt,
      });

      this.logger.log(`Allergie créée avec succès: ${savedAllergy.id}`);
      return savedAllergy;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de l'allergie: ${error.message}`);
      throw error;
    }
  }

  async findByPatientId(patientId: string): Promise<PatientAllergy[]> {
    try {
      this.logger.log(`Recherche des allergies pour le patient: ${patientId}`);

      const allergies = await this.patientAllergyRepository.find({
        where: { patientId },
        relations: ['creator', 'updater'],
        order: {
          createdAt: 'DESC',
        },
      });

      return allergies;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des allergies: ${error.message}`);
      throw error;
    }
  }

  async findActiveByPatientId(patientId: string): Promise<PatientAllergy[]> {
    try {
      this.logger.log(`Recherche des allergies actives pour le patient: ${patientId}`);

      const allergies = await this.patientAllergyRepository.find({
        where: { 
          patientId, 
          status: 'ACTIVE',
        },
        relations: ['creator', 'updater'],
        order: {
          severity: 'DESC',
          createdAt: 'DESC',
        },
      });

      return allergies;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des allergies actives: ${error.message}`);
      throw error;
    }
  }

  async findSevereByPatientId(patientId: string): Promise<PatientAllergy[]> {
    try {
      this.logger.log(`Recherche des allergies sévères pour le patient: ${patientId}`);

      const allergies = await this.patientAllergyRepository.find({
        where: { 
          patientId, 
          status: 'ACTIVE',
          severity: 'SEVERE',
        },
        relations: ['creator', 'updater'],
        order: {
          createdAt: 'DESC',
        },
      });

      return allergies;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des allergies sévères: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string): Promise<PatientAllergy> {
    try {
      const allergy = await this.patientAllergyRepository.findOne({
        where: { id },
        relations: ['patient', 'creator', 'updater'],
      });

      if (!allergy) {
        throw new NotFoundException('Allergie non trouvée');
      }

      return allergy;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche de l'allergie ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateData: {
    allergen?: string;
    severity?: 'MILD' | 'MODERATE' | 'SEVERE';
    reaction?: string;
    notes?: string;
    diagnosedAt?: Date;
    diagnosedBy?: string;
    diagnosisType?: 'CLINICAL' | 'LAB_TEST' | 'SKIN_TEST' | 'BLOOD_TEST';
    updatedBy: string;
  }): Promise<PatientAllergy> {
    try {
      this.logger.log(`Mise à jour de l'allergie: ${id}`);

      const allergy = await this.findById(id);

      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'allergen',
        'severity',
        'reaction',
        'notes',
        'diagnosedAt',
        'diagnosedBy',
        'diagnosisType',
      ];

      const updateFields: any = {};
      
      for (const field of allowedUpdates) {
        if (updateData[field] !== undefined) {
          if (field === 'allergen' || field === 'reaction') {
            updateFields[field] = updateData[field].trim();
          } else {
            updateFields[field] = updateData[field];
          }
        }
      }

      // Mettre à jour automatiquement requiresEpinephrine si la sévérité change
      if (updateData.severity === 'SEVERE') {
        updateFields.requiresEpinephrine = true;
      } else if (updateData.severity && updateData.severity !== 'SEVERE') {
        updateFields.requiresEpinephrine = false;
      }

      updateFields.updatedBy = updateData.updatedBy;
      updateFields.updatedAt = new Date();

      await this.patientAllergyRepository.update(id, updateFields);

      const updatedAllergy = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(allergy.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('allergy-updated', {
        allergyId: id,
        patientId: allergy.patientId,
        updatedFields: Object.keys(updateFields),
        updatedBy: updateData.updatedBy,
        updatedAt: new Date(),
      });

      this.logger.log(`Allergie ${id} mise à jour avec succès`);
      return updatedAllergy;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de l'allergie ${id}: ${error.message}`);
      throw error;
    }
  }

  async resolve(id: string, resolutionNotes?: string, resolvedBy?: string): Promise<PatientAllergy> {
    try {
      this.logger.log(`Résolution de l'allergie: ${id}`);

      const allergy = await this.findById(id);

      if (!allergy.canBeResolved()) {
        throw new BadRequestException('Cette allergie ne peut pas être résolue');
      }

      await this.patientAllergyRepository.update(id, {
        status: 'RESOLVED',
        resolvedAt: new Date(),
        resolutionNotes: resolutionNotes?.trim(),
        updatedBy: resolvedBy,
        updatedAt: new Date(),
      });

      const resolvedAllergy = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(allergy.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('allergy-resolved', {
        allergyId: id,
        patientId: allergy.patientId,
        resolutionNotes,
        resolvedBy,
        resolvedAt: new Date(),
      });

      this.logger.log(`Allergie ${id} résolue avec succès`);
      return resolvedAllergy;
    } catch (error) {
      this.logger.error(`Erreur lors de la résolution de l'allergie ${id}: ${error.message}`);
      throw error;
    }
  }

  async reactivate(id: string, reactivatedBy?: string): Promise<PatientAllergy> {
    try {
      this.logger.log(`Réactivation de l'allergie: ${id}`);

      const allergy = await this.findById(id);

      if (allergy.status !== 'RESOLVED') {
        throw new BadRequestException('Cette allergie est déjà active');
      }

      await this.patientAllergyRepository.update(id, {
        status: 'ACTIVE',
        resolvedAt: null,
        resolutionNotes: null,
        updatedBy: reactivatedBy,
        updatedAt: new Date(),
      });

      const reactivatedAllergy = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(allergy.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('allergy-reactivated', {
        allergyId: id,
        patientId: allergy.patientId,
        reactivatedBy,
        reactivatedAt: new Date(),
      });

      this.logger.log(`Allergie ${id} réactivée avec succès`);
      return reactivatedAllergy;
    } catch (error) {
      this.logger.error(`Erreur lors de la réactivation de l'allergie ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression de l'allergie: ${id}`);

      const allergy = await this.findById(id);

      await this.patientAllergyRepository.delete(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(allergy.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('allergy-deleted', {
        allergyId: id,
        patientId: allergy.patientId,
        deletedBy,
        deletedAt: new Date(),
      });

      this.logger.log(`Allergie ${id} supprimée avec succès`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de l'allergie ${id}: ${error.message}`);
      throw error;
    }
  }

  async findByAllergen(allergen: string): Promise<PatientAllergy[]> {
    try {
      this.logger.log(`Recherche des allergies pour l'allergène: ${allergen}`);

      const allergies = await this.patientAllergyRepository.find({
        where: { 
          allergen: Like(`%${allergen}%`),
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator'],
        order: {
          createdAt: 'DESC',
        },
      });

      return allergies;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche par allergène: ${error.message}`);
      throw error;
    }
  }

  async findBySeverity(severity: 'MILD' | 'MODERATE' | 'SEVERE'): Promise<PatientAllergy[]> {
    try {
      this.logger.log(`Recherche des allergies de sévérité: ${severity}`);

      const allergies = await this.patientAllergyRepository.find({
        where: { 
          severity,
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator'],
        order: {
          createdAt: 'DESC',
        },
      });

      return allergies;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche par sévérité: ${error.message}`);
      throw error;
    }
  }

  async getStatistics(patientId?: string): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques des allergies`);

      const whereCondition = patientId ? { patientId } : {};

      const total = await this.patientAllergyRepository.count({ where: whereCondition });
      const active = await this.patientAllergyRepository.count({ 
        where: { ...whereCondition, status: 'ACTIVE' },
      });
      const resolved = await this.patientAllergyRepository.count({ 
        where: { ...whereCondition, status: 'RESOLVED' },
      });
      const severe = await this.patientAllergyRepository.count({ 
        where: { ...whereCondition, severity: 'SEVERE', status: 'ACTIVE' },
      });
      const requiresEpinephrine = await this.patientAllergyRepository.count({ 
        where: { ...whereCondition, requiresEpinephrine: true, status: 'ACTIVE' },
      });

      // Statistiques par sévérité
      const severityStats = await this.patientAllergyRepository
        .createQueryBuilder('allergy')
        .select('allergy.severity', 'severity')
        .addSelect('COUNT(*)', 'count')
        .where(whereCondition)
        .andWhere('allergy.status = :status', { status: 'ACTIVE' })
        .groupBy('allergy.severity')
        .getRawMany();

      // Statistiques par type de diagnostic
      const diagnosisTypeStats = await this.patientAllergyRepository
        .createQueryBuilder('allergy')
        .select('allergy.diagnosisType', 'diagnosisType')
        .addSelect('COUNT(*)', 'count')
        .where(whereCondition)
        .andWhere('allergy.status = :status', { status: 'ACTIVE' })
        .groupBy('allergy.diagnosisType')
        .getRawMany();

      return {
        total,
        active,
        resolved,
        severe,
        requiresEpinephrine,
        severityBreakdown: severityStats,
        diagnosisTypeBreakdown: diagnosisTypeStats,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques: ${error.message}`);
      throw error;
    }
  }

  async search(searchCriteria: {
    patientId?: string;
    allergen?: string;
    severity?: 'MILD' | 'MODERATE' | 'SEVERE';
    status?: 'ACTIVE' | 'RESOLVED' | 'UNKNOWN';
    diagnosisType?: 'CLINICAL' | 'LAB_TEST' | 'SKIN_TEST' | 'BLOOD_TEST';
    diagnosedAfter?: Date;
    diagnosedBefore?: Date;
    page?: number;
    limit?: number;
  }): Promise<{
    allergies: PatientAllergy[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche avancée d'allergies`);

      const {
        page = 1,
        limit = 20,
        patientId,
        allergen,
        severity,
        status,
        diagnosisType,
        diagnosedAfter,
        diagnosedBefore,
      } = searchCriteria;

      const skip = (page - 1) * limit;
      const where: any = {};

      if (patientId) where.patientId = patientId;
      if (allergen) where.allergen = Like(`%${allergen}%`);
      if (severity) where.severity = severity;
      if (status) where.status = status;
      if (diagnosisType) where.diagnosisType = diagnosisType;

      if (diagnosedAfter || diagnosedBefore) {
        where.diagnosedAt = {};
        if (diagnosedAfter) where.diagnosedAt.gte = diagnosedAfter;
        if (diagnosedBefore) where.diagnosedAt.lte = diagnosedBefore;
      }

      const [allergies, total] = await this.patientAllergyRepository.findAndCount({
        where,
        relations: ['patient', 'creator', 'updater'],
        order: {
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        allergies,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche avancée: ${error.message}`);
      throw error;
    }
  }

  private async updatePatientRiskIndicator(patientId: string): Promise<void> {
    try {
      // Récupérer les allergies actives du patient
      const activeAllergies = await this.findActiveByPatientId(patientId);

      // Calculer l'indicateur de risque basé sur les allergies
      let riskIndicator: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';

      if (activeAllergies.length === 0) {
        riskIndicator = 'LOW';
      } else if (activeAllergies.some(allergy => allergy.severity === 'SEVERE')) {
        riskIndicator = 'CRITICAL';
      } else if (activeAllergies.some(allergy => allergy.severity === 'MODERATE')) {
        riskIndicator = 'HIGH';
      } else if (activeAllergies.length > 3) {
        riskIndicator = 'MODERATE';
      }

      // Mettre à jour l'indicateur de risque du patient
      await this.patientRepository.update(patientId, {
        riskIndicator,
        updatedAt: new Date(),
      });

      this.logger.log(`Indicateur de risque mis à jour pour le patient ${patientId}: ${riskIndicator}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de l'indicateur de risque: ${error.message}`);
    }
  }

  // Méthodes d'export/import
  async exportAllergies(patientId?: string, format: string = 'JSON'): Promise<any> {
    try {
      this.logger.log(`Export des allergies au format: ${format}`);

      const allergies = patientId 
        ? await this.findByPatientId(patientId)
        : await this.patientAllergyRepository.find({
            relations: ['patient', 'creator'],
          });

      const exportData = PatientAllergy.toExportFormat(allergies);

      if (format === 'CSV') {
        // Implémenter la conversion CSV
        return {
          format: 'CSV',
          data: this.convertToCSV(exportData),
          filename: `allergies_export_${Date.now()}.csv`,
        };
      }

      return {
        format: 'JSON',
        data: exportData,
        filename: `allergies_export_${Date.now()}.json`,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l'export des allergies: ${error.message}`);
      throw error;
    }
  }

  async importAllergies(data: any[], userId: string): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    try {
      this.logger.log(`Import de ${data.length} allergies`);

      let successful = 0;
      let failed = 0;
      const errors: string[] = [];

      for (let i = 0; i < data.length; i++) {
        try {
          const allergyData = PatientAllergy.fromImportFormat(data[i]);
          allergyData.createdBy = userId;

          await this.create(allergyData);
          successful++;
        } catch (error) {
          failed++;
          errors.push(`Ligne ${i + 1}: ${error.message}`);
        }
      }

      this.logger.log(`Import terminé: ${successful} succès, ${failed} échecs`);
      return { successful, failed, errors };
    } catch (error) {
      this.logger.error(`Erreur lors de l'import des allergies: ${error.message}`);
      throw error;
    }
  }

  private convertToCSV(data: any[]): string {
    const headers = [
      'ID',
      'Patient ID',
      'Allergène',
      'Sévérité',
      'Réaction',
      'Notes',
      'Date de diagnostic',
      'Diagnostiqué par',
      'Type de diagnostic',
      'Statut',
      'Date de résolution',
      'Notes de résolution',
      'Nécessite épinéphrine',
      'Date de création',
    ];

    const csvRows = [headers.join(',')];

    for (const row of data) {
      const csvRow = [
        row.id || '',
        row.patientId || '',
        `"${row.allergen || ''}"`,
        row.severity || '',
        `"${row.reaction || ''}"`,
        `"${row.notes || ''}"`,
        row.diagnosedAt || '',
        `"${row.diagnosedBy || ''}"`,
        row.diagnosisType || '',
        row.status || '',
        row.resolvedAt || '',
        `"${row.resolutionNotes || ''}"`,
        row.requiresEpinephrine || false,
        row.createdAt || '',
      ];
      csvRows.push(csvRow.join(','));
    }

    return csvRows.join('\n');
  }
}
