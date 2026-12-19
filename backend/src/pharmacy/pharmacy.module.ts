import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Medicine } from './entities/medicine.entity';
import { Dispense } from './entities/dispense.entity';
import { PharmacyService } from './pharmacy.service';
import { PharmacyController } from './pharmacy.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Medicine, Dispense])],
  controllers: [PharmacyController],
  providers: [PharmacyService],
  exports: [PharmacyService, TypeOrmModule],
})
export class PharmacyModule {}
