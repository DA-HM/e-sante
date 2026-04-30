import { Injectable, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Patient } from '../database/entities/patient.entity';
import { Prescription } from '../database/entities/prescription.entity';
import { EncryptionService } from '../security/services/encryption.service';
import * as crypto from 'crypto';

export enum NFCStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  LOST = 'LOST',
  STOLEN = 'STOLEN',
  EXPIRED = 'EXPIRED',
}

interface NFCCard {
  id: string;
  patientId: string;
  status: NFCStatus;
  cardHash: string;
  pinHash?: string;
  activatedAt?: Date;
  deactivatedAt?: Date;
  lastUsedAt?: Date;
  useCount: number;
}

@Injectable()
export class NFCService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Prescription)
    private readonly prescriptionRepository: Repository<Prescription>,
    private readonly encryptionService: EncryptionService,
  ) {}

  private generateCardId(): string {
    return 'NFC-' + crypto.randomBytes(8).toString('hex').toUpperCase();
  }

  async createCard(patientId: string, pin?: string): Promise<NFCCard> {
    const patient = await this.patientRepository.findOne({ where: { id: patientId } });
    if (!patient) {
      throw new NotFoundException('Patient non trouvé');
    }

    const cardId = this.generateCardId();
    const cardHash = this.encryptionService.hash(cardId);
    const pinHash = pin ? await this.hashPin(pin) : undefined;

    const card: NFCCard = {
      id: cardId,
      patientId,
      status: NFCStatus.INACTIVE,
      cardHash,
      pinHash,
      useCount: 0,
    };

    await this.patientRepository.update(patientId, {
      nfcCardId: cardId,
      nfcPinHash: pinHash,
    });

    return card;
  }

  async activateCard(cardId: string, pin?: string): Promise<NFCCard> {
    const patient = await this.patientRepository.findOne({
      where: { nfcCardId: cardId },
    });

    if (!patient) {
      throw new NotFoundException('Carte NFC non trouvée');
    }

    if (patient.nfcPinHash && pin) {
      const isValidPin = await this.verifyPin(pin, patient.nfcPinHash);
      if (!isValidPin) {
        throw new UnauthorizedException('Code PIN incorrect');
      }
    }

    await this.patientRepository.update(patient.id, {
      nfcEnabled: true,
      nfcActivatedAt: new Date(),
    });

    return {
      id: cardId,
      patientId: patient.id,
      status: NFCStatus.ACTIVE,
      cardHash: this.encryptionService.hash(cardId),
      activatedAt: new Date(),
      useCount: 0,
    };
  }

  async deactivateCard(cardId: string): Promise<void> {
    const patient = await this.patientRepository.findOne({
      where: { nfcCardId: cardId },
    });

    if (!patient) {
      throw new NotFoundException('Carte NFC non trouvée');
    }

    await this.patientRepository.update(patient.id, {
      nfcEnabled: false,
      nfcCardId: null,
      nfcPinHash: null,
    });
  }

  async replaceCard(oldCardId: string, reason: string): Promise<NFCCard> {
    const patient = await this.patientRepository.findOne({
      where: { nfcCardId: oldCardId },
    });

    if (!patient) {
      throw new NotFoundException('Ancienne carte NFC non trouvée');
    }

    await this.deactivateCard(oldCardId);

    return this.createCard(patient.id);
  }

  async verifyAndReadCard(
    cardId: string,
    pin: string | undefined,
    readerId: string,
  ): Promise<any> {
    const patient = await this.patientRepository.findOne({
      where: { nfcCardId: cardId },
      relations: ['allergiesDetails'],
    });

    if (!patient) {
      throw new NotFoundException('Carte NFC non reconnue');
    }

    if (!patient.nfcEnabled) {
      throw new UnauthorizedException('Carte NFC désactivée');
    }

    if (patient.nfcPinHash && pin) {
      const isValidPin = await this.verifyPin(pin, patient.nfcPinHash);
      if (!isValidPin) {
        throw new UnauthorizedException('Code PIN incorrect');
      }
    }

    return {
      patientId: patient.id,
      firstName: patient.firstName,
      lastName: patient.lastName,
      bloodType: patient.bloodType,
      allergies: patient.allergies,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactPhone: patient.emergencyContactPhone,
      criticalInfo: this.getCriticalInfo(patient),
    };
  }

  async getPrescriptionsByCard(
    cardId: string,
    pin: string | undefined,
  ): Promise<Prescription[]> {
    const patient = await this.patientRepository.findOne({
      where: { nfcCardId: cardId },
    });

    if (!patient) {
      throw new NotFoundException('Carte NFC non reconnue');
    }

    if (patient.nfcPinHash && pin) {
      const isValidPin = await this.verifyPin(pin, patient.nfcPinHash);
      if (!isValidPin) {
        throw new UnauthorizedException('Code PIN incorrect');
      }
    }

    return this.prescriptionRepository.find({
      where: {
        patientId: patient.id,
        status: 'ACTIVE' as any,
        isNfcAccessible: true,
      },
      relations: ['items'],
    });
  }

  async getPatientCards(patientId: string): Promise<any[]> {
    const patient = await this.patientRepository.findOne({
      where: { id: patientId },
    });

    if (!patient || !patient.nfcCardId) {
      return [];
    }

    return [{
      id: patient.nfcCardId,
      status: patient.nfcEnabled ? NFCStatus.ACTIVE : NFCStatus.INACTIVE,
      activatedAt: patient.nfcActivatedAt,
    }];
  }

  async getNfcStats(): Promise<any> {
    const totalCards = await this.patientRepository.count({
      where: { nfcCardId: Not(null) },
    });

    const activeCards = await this.patientRepository.count({
      where: { nfcEnabled: true },
    });

    return {
      totalCards,
      activeCards,
      inactiveCards: totalCards - activeCards,
    };
  }

  private async hashPin(pin: string): Promise<string> {
    return crypto.createHash('sha256').update(pin).digest('hex');
  }

  private async verifyPin(pin: string, hash: string): Promise<boolean> {
    const pinHash = crypto.createHash('sha256').update(pin).digest('hex');
    return pinHash === hash;
  }

  private getCriticalInfo(patient: Patient): string[] {
    const criticalInfo: string[] = [];

    if (patient.bloodType) {
      criticalInfo.push(`Groupe sanguin: ${patient.bloodType}`);
    }

    if (patient.allergies) {
      criticalInfo.push(`Allergies: ${patient.allergies}`);
    }

    if (patient.chronicConditions) {
      criticalInfo.push(`Conditions chroniques: ${patient.chronicConditions}`);
    }

    return criticalInfo;
  }
}
