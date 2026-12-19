import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LabTest } from './entities/lab-test.entity';
import { LabTestsService } from './lab-tests.service';
import { LabTestsController } from './lab-tests.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LabTest])],
  controllers: [LabTestsController],
  providers: [LabTestsService],
  exports: [LabTestsService, TypeOrmModule],
})
export class LabTestsModule {}
