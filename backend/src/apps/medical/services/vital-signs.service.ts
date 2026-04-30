import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VitalSigns } from '../../../database/entities/vital-signs.entity';
import { CreateVitalSignsDto } from '../dto/create-vital-signs.dto';
import { UpdateVitalSignsDto } from '../dto/update-vital-signs.dto';

@Injectable()
export class VitalSignsService {
  constructor(
    @InjectRepository(VitalSigns)
    private vitalSignsRepository: Repository<VitalSigns>,
  ) {}

  async create(createDto: CreateVitalSignsDto): Promise<VitalSigns> {
    const vitalSigns = this.vitalSignsRepository.create({
      ...createDto,
      measuredAt: createDto.measuredAt ? new Date(createDto.measuredAt) : new Date(),
    });
    return this.vitalSignsRepository.save(vitalSigns);
  }

  async findByPatient(patientId: string): Promise<VitalSigns[]> {
    return this.vitalSignsRepository.find({
      where: { patientId },
      order: { measuredAt: 'DESC' },
    });
  }

  async findLatest(patientId: string): Promise<VitalSigns | null> {
    return this.vitalSignsRepository.findOne({
      where: { patientId },
      order: { measuredAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<VitalSigns> {
    const vitalSigns = await this.vitalSignsRepository.findOne({ where: { id } });
    if (!vitalSigns) {
      throw new NotFoundException('Signes vitaux non trouvés');
    }
    return vitalSigns;
  }

  async update(id: string, updateDto: UpdateVitalSignsDto): Promise<VitalSigns> {
    const vitalSigns = await this.findOne(id);
    Object.assign(vitalSigns, updateDto);
    return this.vitalSignsRepository.save(vitalSigns);
  }

  async remove(id: string): Promise<void> {
    const vitalSigns = await this.findOne(id);
    await this.vitalSignsRepository.remove(vitalSigns);
  }
}
