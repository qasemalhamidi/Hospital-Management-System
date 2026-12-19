import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Radiology } from './entities/radiology.entity';
import { RadiologyService } from './radiology.service';
import { RadiologyController } from './radiology.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Radiology])],
  controllers: [RadiologyController],
  providers: [RadiologyService],
  exports: [RadiologyService, TypeOrmModule],
})
export class RadiologyModule {}
