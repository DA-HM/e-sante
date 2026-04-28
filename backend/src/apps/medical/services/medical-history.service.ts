import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { MedicalHistory } from '../../libs/database/entities/medical-history.entity';
import { Patient } from '../../libs/database/entities/patient.entity';
import { User } from '../../libs/database/entities/user.entity';
import { Appointment } from '../../libs/database/entities/appointment.entity';
import { UserRole } from '@e-sante/shared';

@Injectable()
export class MedicalHistoryService {
  private readonly logger = new Logger(MedicalHistoryService.name);

  constructor(
    @InjectRepository(MedicalHistory)
    private medicalHistoryRepository: Repository<MedicalHistory>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    private configService: ConfigService,
    @InjectQueue('medical-notifications') private medicalNotificationsQueue: Queue,
  ) {}

  async create(historyData: {
    patientId: string;
    condition: string;
    icd10Code?: string;
    diagnosisDate?: Date;
    diagnosedBy?: string;
    diagnosedByUserId?: string;
    status?: 'ACTIVE' | 'RESOLVED' | 'CHRONIC' | 'MANAGED' | 'UNKNOWN';
    severity?: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
    isChronic?: boolean;
    category?: 'CARDIOVASCULAR' | 'RESPIRATORY' | 'DIGESTIVE' | 'NEUROLOGICAL' | 'ENDOCRINE' | 'MUSCULOSKELETAL' | 'INFECTIOUS' | 'CANCER' | 'MENTAL_HEALTH' | 'OTHER';
    notes?: string;
    treatment?: string;
    medications?: string[];
    symptoms?: string[];
    riskFactors?: string[];
    symptomsStartDate?: Date;
    appointmentId?: string;
    prescriptionId?: string;
    requiresFollowUp?: boolean;
    followUpFrequencyDays?: number;
    dailyImpact?: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
    isGenetic?: boolean;
    geneticNotes?: string;
    isOccupational?: boolean;
    occupationalNotes?: string;
    createdBy: string;
  }): Promise<MedicalHistory> {
    try {
      this.logger.log(`Création d'un historique médical pour le patient: ${historyData.patientId}`);

      // Vérifier si le patient existe
      const patient = await this.patientRepository.findOne({
        where: { id: historyData.patientId, isActive: true },
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier si la condition existe déjà pour ce patient
      const existingHistory = await this.medicalHistoryRepository.findOne({
        where: {
          patientId: historyData.patientId,
          condition: historyData.condition.trim().toLowerCase(),
          status: 'ACTIVE',
        },
      });

      if (existingHistory) {
        throw new ConflictException('Cette condition médicale existe déjà pour ce patient');
      }

      // Créer l'historique médical
      const medicalHistory = this.medicalHistoryRepository.create({
        id: uuidv4(),
        patientId: historyData.patientId,
        condition: historyData.condition.trim(),
        icd10Code: historyData.icd10Code?.trim().toUpperCase(),
        diagnosisDate: historyData.diagnosisDate || new Date(),
        diagnosedBy: historyData.diagnosedBy?.trim(),
        diagnosedByUserId: historyData.diagnosedByUserId,
        status: historyData.status || 'ACTIVE',
        severity: historyData.severity,
        isChronic: historyData.isChronic || false,
        category: historyData.category,
        notes: historyData.notes?.trim(),
        treatment: historyData.treatment?.trim(),
        medications: historyData.medications || [],
        symptoms: historyData.symptoms || [],
        riskFactors: historyData.riskFactors || [],
        symptomsStartDate: historyData.symptomsStartDate,
        appointmentId: historyData.appointmentId,
        prescriptionId: historyData.prescriptionId,
        requiresFollowUp: historyData.requiresFollowUp || false,
        followUpFrequencyDays: historyData.followUpFrequencyDays,
        dailyImpact: historyData.dailyImpact,
        isGenetic: historyData.isGenetic || false,
        geneticNotes: historyData.geneticNotes?.trim(),
        isOccupational: historyData.isOccupational || false,
        occupationalNotes: historyData.occupationalNotes?.trim(),
        createdBy: historyData.createdBy,
      });

      // Si c'est une condition chronique, mettre à jour le statut
      if (historyData.isChronic) {
        medicalHistory.status = 'CHRONIC';
      }

      const savedHistory = await this.medicalHistoryRepository.save(medicalHistory);

      // Mettre à jour l'indicateur de risque du patient si nécessaire
      await this.updatePatientRiskIndicator(historyData.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('medical-history-created', {
        historyId: savedHistory.id,
        patientId: historyData.patientId,
        condition: savedHistory.condition,
        severity: savedHistory.severity,
        isChronic: savedHistory.isChronic,
        createdBy: historyData.createdBy,
        createdAt: savedHistory.createdAt,
      });

      this.logger.log(`Historique médical créé avec succès: ${savedHistory.id}`);
      return savedHistory;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de l'historique médical: ${error.message}`);
      throw error;
    }
  }

  async findByPatientId(patientId: string, options: {
    page?: number;
    limit?: number;
    condition?: string;
    status?: string;
    category?: string;
    isChronic?: boolean;
    severity?: string;
  } = {}): Promise<{
    records: MedicalHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche de l'historique médical pour le patient: ${patientId}`);

      const {
        page = 1,
        limit = 20,
        condition,
        status,
        category,
        isChronic,
        severity,
      } = options;

      const skip = (page - 1) * limit;
      const where: any = { patientId };

      if (condition) where.condition = Like(`%${condition}%`);
      if (status) where.status = status;
      if (category) where.category = category;
      if (isChronic !== undefined) where.isChronic = isChronic;
      if (severity) where.severity = severity;

      const [records, total] = await this.medicalHistoryRepository.findAndCount({
        where,
        relations: ['patient', 'creator', 'updater', 'diagnosingDoctor', 'appointment', 'prescription'],
        order: {
          diagnosisDate: 'DESC',
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        records,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche de l'historique médical: ${error.message}`);
      throw error;
    }
  }

  async findChronicByPatientId(patientId: string): Promise<MedicalHistory[]> {
    try {
      this.logger.log(`Recherche des conditions chroniques pour le patient: ${patientId}`);

      const records = await this.medicalHistoryRepository.find({
        where: { 
          patientId,
          isChronic: true,
        },
        relations: ['patient', 'creator', 'updater', 'diagnosingDoctor'],
        order: {
          diagnosisDate: 'DESC',
        },
      });

      return records;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des conditions chroniques: ${error.message}`);
      throw error;
    }
  }

  async findActiveByPatientId(patientId: string): Promise<MedicalHistory[]> {
    try {
      this.logger.log(`Recherche des conditions actives pour le patient: ${patientId}`);

      const records = await this.medicalHistoryRepository.find({
        where: { 
          patientId,
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator', 'updater', 'diagnosingDoctor'],
        order: {
          diagnosisDate: 'DESC',
        },
      });

      return records;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des conditions actives: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string): Promise<MedicalHistory> {
    try {
      const record = await this.medicalHistoryRepository.findOne({
        where: { id },
        relations: ['patient', 'creator', 'updater', 'diagnosingDoctor', 'appointment', 'prescription'],
      });

      if (!record) {
        throw new NotFoundException('Historique médical non trouvé');
      }

      return record;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche de l'historique médical ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateData: {
    condition?: string;
    icd10Code?: string;
    diagnosisDate?: Date;
    diagnosedBy?: string;
    diagnosedByUserId?: string;
    status?: 'ACTIVE' | 'RESOLVED' | 'CHRONIC' | 'MANAGED' | 'UNKNOWN';
    severity?: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
    isChronic?: boolean;
    category?: 'CARDIOVASCULAR' | 'RESPIRATORY' | 'DIGESTIVE' | 'NEUROLOGICAL' | 'ENDOCRINE' | 'MUSCULOSKELETAL' | 'INFECTIOUS' | 'CANCER' | 'MENTAL_HEALTH' | 'OTHER';
    notes?: string;
    treatment?: string;
    medications?: string[];
    symptoms?: string[];
    riskFactors?: string[];
    symptomsStartDate?: Date;
    requiresFollowUp?: boolean;
    followUpFrequencyDays?: number;
    dailyImpact?: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';
    isGenetic?: boolean;
    geneticNotes?: string;
    isOccupational?: boolean;
    occupationalNotes?: string;
    updatedBy: string;
  }): Promise<MedicalHistory> {
    try {
      this.logger.log(`Mise à jour de l'historique médical: ${id}`);

      const record = await this.findById(id);

      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'condition',
        'icd10Code',
        'diagnosisDate',
        'diagnosedBy',
        'diagnosedByUserId',
        'status',
        'severity',
        'isChronic',
        'category',
        'notes',
        'treatment',
        'medications',
        'symptoms',
        'riskFactors',
        'symptomsStartDate',
        'requiresFollowUp',
        'followUpFrequencyDays',
        'dailyImpact',
        'isGenetic',
        'geneticNotes',
        'isOccupational',
        'occupationalNotes',
      ];

      const updateFields: any = {};
      
      for (const field of allowedUpdates) {
        if (updateData[field] !== undefined) {
          if (field === 'condition' || field === 'icd10Code' || field === 'diagnosedBy' || field === 'notes' || field === 'treatment' || field === 'geneticNotes' || field === 'occupationalNotes') {
            updateFields[field] = updateData[field].trim();
          } else if (field === 'icd10Code') {
            updateFields[field] = updateData[field].trim().toUpperCase();
          } else {
            updateFields[field] = updateData[field];
          }
        }
      }

      // Si le statut devient chronique, mettre à jour isChronic
      if (updateData.status === 'CHRONIC') {
        updateFields.isChronic = true;
      }

      updateFields.updatedBy = updateData.updatedBy;
      updateFields.updatedAt = new Date();

      await this.medicalHistoryRepository.update(id, updateFields);

      const updatedRecord = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(record.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('medical-history-updated', {
        historyId: id,
        patientId: record.patientId,
        updatedFields: Object.keys(updateFields),
        updatedBy: updateData.updatedBy,
        updatedAt: new Date(),
      });

      this.logger.log(`Historique médical ${id} mis à jour avec succès`);
      return updatedRecord;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de l'historique médical ${id}: ${error.message}`);
      throw error;
    }
  }

  async resolve(id: string, resolutionNotes?: string, resolvedBy?: string): Promise<MedicalHistory> {
    try {
      this.logger.log(`Résolution de l'historique médical: ${id}`);

      const record = await this.findById(id);

      if (!record.canBeResolved()) {
        throw new BadRequestException('Cette condition ne peut pas être résolue');
      }

      await this.medicalHistoryRepository.update(id, {
        status: 'RESOLVED',
        resolutionDate: new Date(),
        resolutionNotes: resolutionNotes?.trim(),
        updatedBy: resolvedBy,
        updatedAt: new Date(),
      });

      const resolvedRecord = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(record.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('medical-history-resolved', {
        historyId: id,
        patientId: record.patientId,
        condition: record.condition,
        resolutionNotes,
        resolvedBy,
        resolvedAt: new Date(),
      });

      this.logger.log(`Historique médical ${id} résolu avec succès`);
      return resolvedRecord;
    } catch (error) {
      this.logger.error(`Erreur lors de la résolution de l'historique médical ${id}: ${error.message}`);
      throw error;
    }
  }

  async reactivate(id: string, reactivatedBy?: string): Promise<MedicalHistory> {
    try {
      this.logger.log(`Réactivation de l'historique médical: ${id}`);

      const record = await this.findById(id);

      if (record.status !== 'RESOLVED') {
        throw new BadRequestException('Cette condition est déjà active');
      }

      await this.medicalHistoryRepository.update(id, {
        status: 'ACTIVE',
        resolutionDate: null,
        resolutionNotes: null,
        updatedBy: reactivatedBy,
        updatedAt: new Date(),
      });

      const reactivatedRecord = await this.findById(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(record.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('medical-history-reactivated', {
        historyId: id,
        patientId: record.patientId,
        condition: record.condition,
        reactivatedBy,
        reactivatedAt: new Date(),
      });

      this.logger.log(`Historique médical ${id} réactivé avec succès`);
      return reactivatedRecord;
    } catch (error) {
      this.logger.error(`Erreur lors de la réactivation de l'historique médical ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression de l'historique médical: ${id}`);

      const record = await this.findById(id);

      await this.medicalHistoryRepository.delete(id);

      // Mettre à jour l'indicateur de risque du patient
      await this.updatePatientRiskIndicator(record.patientId);

      // Envoyer une notification
      await this.medicalNotificationsQueue.add('medical-history-deleted', {
        historyId: id,
        patientId: record.patientId,
        condition: record.condition,
        deletedBy,
        deletedAt: new Date(),
      });

      this.logger.log(`Historique médical ${id} supprimé avec succès`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de l'historique médical ${id}: ${error.message}`);
      throw error;
    }
  }

  async findByCondition(condition: string): Promise<MedicalHistory[]> {
    try {
      this.logger.log(`Recherche par condition: ${condition}`);

      const records = await this.medicalHistoryRepository.find({
        where: { 
          condition: Like(`%${condition}%`),
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator', 'diagnosingDoctor'],
        order: {
          diagnosisDate: 'DESC',
        },
      });

      return records;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche par condition: ${error.message}`);
      throw error;
    }
  }

  async findByCategory(category: string): Promise<MedicalHistory[]> {
    try {
      this.logger.log(`Recherche par catégorie: ${category}`);

      const records = await this.medicalHistoryRepository.find({
        where: { 
          category,
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator', 'diagnosingDoctor'],
        order: {
          diagnosisDate: 'DESC',
        },
      });

      return records;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche par catégorie: ${error.message}`);
      throw error;
    }
  }

  async findByIcd10Code(icd10Code: string): Promise<MedicalHistory[]> {
    try {
      this.logger.log(`Recherche par code CIM-10: ${icd10Code}`);

      const records = await this.medicalHistoryRepository.find({
        where: { 
          icd10Code: icd10Code.toUpperCase(),
          status: 'ACTIVE',
        },
        relations: ['patient', 'creator', 'diagnosingDoctor'],
        order: {
          diagnosisDate: 'DESC',
        },
      });

      return records;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche par code CIM-10: ${error.message}`);
      throw error;
    }
  }

  async getStatistics(patientId?: string): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques de l'historique médical`);

      const whereCondition = patientId ? { patientId } : {};

      const total = await this.medicalHistoryRepository.count({ where: whereCondition });
      const active = await this.medicalHistoryRepository.count({ 
        where: { ...whereCondition, status: 'ACTIVE' },
      });
      const resolved = await this.medicalHistoryRepository.count({ 
        where: { ...whereCondition, status: 'RESOLVED' },
      });
      const chronic = await this.medicalHistoryRepository.count({ 
        where: { ...whereCondition, isChronic: true },
      });
      const severe = await this.medicalHistoryRepository.count({ 
        where: { ...whereCondition, severity: 'SEVERE', status: 'ACTIVE' },
      });
      const critical = await this.medicalHistoryRepository.count({ 
        where: { ...whereCondition, severity: 'CRITICAL', status: 'ACTIVE' },
      });

      // Statistiques par catégorie
      const categoryStats = await this.medicalHistoryRepository
        .createQueryBuilder('history')
        .select('history.category', 'category')
        .addSelect('COUNT(*)', 'count')
        .where(whereCondition)
        .andWhere('history.status = :status', { status: 'ACTIVE' })
        .groupBy('history.category')
        .getRawMany();

      // Statistiques par sévérité
      const severityStats = await this.medicalHistoryRepository
        .createQueryBuilder('history')
        .select('history.severity', 'severity')
        .addSelect('COUNT(*)', 'count')
        .where(whereCondition)
        .andWhere('history.status = :status', { status: 'ACTIVE' })
        .groupBy('history.severity')
        .getRawMany();

      // Statistiques par statut
      const statusStats = await this.medicalHistoryRepository
        .createQueryBuilder('history')
        .select('history.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where(whereCondition)
        .groupBy('history.status')
        .getRawMany();

      return {
        total,
        active,
        resolved,
        chronic,
        severe,
        critical,
        categoryBreakdown: categoryStats,
        severityBreakdown: severityStats,
        statusBreakdown: statusStats,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques: ${error.message}`);
      throw error;
    }
  }

  private async updatePatientRiskIndicator(patientId: string): Promise<void> {
    try {
      // Récupérer l'historique médical actif du patient
      const activeHistory = await this.findActiveByPatientId(patientId);

      // Calculer l'indicateur de risque basé sur l'historique médical
      let riskIndicator: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' = 'LOW';

      if (activeHistory.length === 0) {
        riskIndicator = 'LOW';
      } else if (activeHistory.some(record => record.severity === 'CRITICAL')) {
        riskIndicator = 'CRITICAL';
      } else if (activeHistory.some(record => record.severity === 'SEVERE')) {
        riskIndicator = 'HIGH';
      } else if (activeHistory.some(record => record.isChronic)) {
        riskIndicator = 'HIGH';
      } else if (activeHistory.length > 3) {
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
  async exportMedicalHistory(patientId?: string, format: string = 'JSON'): Promise<any> {
    try {
      this.logger.log(`Export de l'historique médical au format: ${format}`);

      const records = patientId 
        ? await this.findByPatientId(patientId, { limit: 10000 })
        : await this.medicalHistoryRepository.find({
            relations: ['patient', 'creator', 'diagnosingDoctor'],
            take: 10000,
          });

      const exportData = MedicalHistory.toExportFormat(records.records || records);

      if (format === 'CSV') {
        return {
          format: 'CSV',
          data: this.convertToCSV(exportData),
          filename: `medical_history_export_${Date.now()}.csv`,
        };
      }

      return {
        format: 'JSON',
        data: exportData,
        filename: `medical_history_export_${Date.now()}.json`,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l'export de l'historique médical: ${error.message}`);
      throw error;
    }
  }

  async importMedicalHistory(data: any[], userId: string): Promise<{
    successful: number;
    failed: number;
    errors: string[];
  }> {
    try {
      this.logger.log(`Import de ${data.length} enregistrements médicaux`);

      let successful = 0;
      let failed = 0;
      const errors: string[] = [];

      for (let i = 0; i < data.length; i++) {
        try {
          const historyData = MedicalHistory.fromImportFormat(data[i]);
          historyData.createdBy = userId;

          await this.create(historyData);
          successful++;
        } catch (error) {
          failed++;
          errors.push(`Ligne ${i + 1}: ${error.message}`);
        }
      }

      this.logger.log(`Import terminé: ${successful} succès, ${failed} échecs`);
      return { successful, failed, errors };
    } catch (error) {
      this.logger.error(`Erreur lors de l'import de l'historique médical: ${error.message}`);
      throw error;
    }
  }

  private convertToCSV(data: any[]): string {
    const headers = [
      'ID',
      'Patient ID',
      'Condition',
      'Code CIM-10',
      'Date de diagnostic',
      'Diagnostiqué par',
      'Statut',
      'Sévérité',
      'Chronique',
      'Catégorie',
      'Notes',
      'Traitement',
      'Médications',
      'Symptômes',
      'Facteurs de risque',
      'Date de début des symptômes',
      'Date de résolution',
      'Notes de résolution',
      'Nécessite un suivi',
      'Impact quotidien',
      'Génétique',
      'Professionnel',
      'Date de création',
    ];

    const csvRows = [headers.join(',')];

    for (const row of data) {
      const csvRow = [
        row.id || '',
        row.patientId || '',
        `"${row.condition || ''}"`,
        row.icd10Code || '',
        row.diagnosisDate || '',
        `"${row.diagnosedBy || ''}"`,
        row.status || '',
        row.severity || '',
        row.isChronic || false,
        row.category || '',
        `"${row.notes || ''}"`,
        `"${row.treatment || ''}"`,
        `"${(row.medications || []).join(';')}"`,
        `"${(row.symptoms || []).join(';')}"`,
        `"${(row.riskFactors || []).join(';')}"`,
        row.symptomsStartDate || '',
        row.resolutionDate || '',
        `"${row.resolutionNotes || ''}"`,
        row.requiresFollowUp || false,
        row.dailyImpact || '',
        row.isGenetic || false,
        row.isOccupational || false,
        row.createdAt || '',
      ];
      csvRows.push(csvRow.join(','));
    }

    return csvRows.join('\n');
  }
}
