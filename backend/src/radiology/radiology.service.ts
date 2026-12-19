import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Radiology } from './entities/radiology.entity';
import { CreateRadiologyDto } from './dto/create-radiology.dto';
import { UpdateRadiologyDto } from './dto/update-radiology.dto';

@Injectable()
export class RadiologyService {
  constructor(
    @InjectRepository(Radiology) private readonly radiologyRepo: Repository<Radiology>,
  ) {}

  create(dto: CreateRadiologyDto): Promise<Radiology> {
    const scan = this.radiologyRepo.create(dto);
    return this.radiologyRepo.save(scan);
  }

  async findAll(params: { page?: number; limit?: number; patientId?: number }) {
    const { page = 1, limit = 20, patientId } = params;
    const where: any = {};
    if (patientId) where.patientId = patientId;

    const [items, total] = await this.radiologyRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { scanDate: 'DESC' },
    });
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<Radiology> {
    const scan = await this.radiologyRepo.findOne({ where: { id } });
    if (!scan) throw new NotFoundException('Radiology scan not found');
    return scan;
  }

  async update(id: number, dto: UpdateRadiologyDto): Promise<Radiology> {
    const scan = await this.findOne(id);
    Object.assign(scan, dto);
    return this.radiologyRepo.save(scan);
  }

  async remove(id: number): Promise<void> {
    const scan = await this.findOne(id);
    await this.radiologyRepo.remove(scan);
  }
}
