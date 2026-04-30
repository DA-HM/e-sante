import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalHistory } from '../../../database/entities/medical-history.entity';
import { CreateMedicalRecordDto } from '../dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from '../dto/update-medical-record.dto';
import { SearchMedicalRecordDto } from '../dto/search-medical-record.dto';

@Injectable()
export class MedicalRecordService {
  constructor(
    @InjectRepository(MedicalHistory)
    private medicalHistoryRepository: Repository<MedicalHistory>,
  ) {}

  async create(createDto: CreateMedicalRecordDto): Promise<MedicalHistory> {
    const record = this.medicalHistoryRepository.create({
      ...createDto,
      visitDate: new Date(createDto.visitDate),
    });
    return this.medicalHistoryRepository.save(record);
  }

  async findByPatient(patientId: string, searchDto: SearchMedicalRecordDto): Promise<{ data: MedicalHistory[]; total: number }> {
    const { page = 1, limit = 10 } = searchDto;
    const skip = (page - 1) * limit;

    const [data, total] = await this.medicalHistoryRepository.findAndCount({
      where: { patientId },
      skip,
      take: limit,
      order: { visitDate: 'DESC' },
    });

    return { data, total };
  }

  async findOne(id: string): Promise<MedicalHistory> {
    const record = await this.medicalHistoryRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException('Dossier médical non trouvé');
    }
    return record;
  }

  async update(id: string, updateDto: UpdateMedicalRecordDto): Promise<MedicalHistory> {
    const record = await this.findOne(id);
    Object.assign(record, updateDto);
    return this.medicalHistoryRepository.save(record);
  }

  async remove(id: string): Promise<void> {
    const record = await this.findOne(id);
    await this.medicalHistoryRepository.remove(record);
  }
}
