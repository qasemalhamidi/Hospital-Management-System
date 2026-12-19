import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LabTest } from './entities/lab-test.entity';
import { CreateLabTestDto } from './dto/create-lab-test.dto';
import { UpdateLabTestDto } from './dto/update-lab-test.dto';

@Injectable()
export class LabTestsService {
  constructor(
    @InjectRepository(LabTest) private readonly labTestsRepo: Repository<LabTest>,
  ) {}

  create(dto: CreateLabTestDto): Promise<LabTest> {
    const test = this.labTestsRepo.create(dto);
    return this.labTestsRepo.save(test);
  }

  async findAll(params: { page?: number; limit?: number; patientId?: number; status?: string }) {
    const { page = 1, limit = 20, patientId, status } = params;
    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (status) where.status = status;

    const [items, total] = await this.labTestsRepo.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { testDate: 'DESC' },
    });
    return { items, total, page, limit };
  }

  async findOne(id: number): Promise<LabTest> {
    const test = await this.labTestsRepo.findOne({ where: { id } });
    if (!test) throw new NotFoundException('Lab test not found');
    return test;
  }

  async update(id: number, dto: UpdateLabTestDto): Promise<LabTest> {
    const test = await this.findOne(id);
    Object.assign(test, dto);
    return this.labTestsRepo.save(test);
  }

  async remove(id: number): Promise<void> {
    const test = await this.findOne(id);
    await this.labTestsRepo.remove(test);
  }
}
