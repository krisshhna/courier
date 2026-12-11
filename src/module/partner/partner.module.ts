import { Global, Module } from '@nestjs/common';
import { PartnerService } from './partner.service.js';
import { PartnerController } from './partner.controller.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Partner, PartnerFactory } from './partner.schema.js';

@Global()
@Module({
  imports:[
    MongooseModule.forFeature([
      {name:Partner.name, schema:PartnerFactory}
    ])
  ],
  controllers: [PartnerController],
  providers: [PartnerService],
  exports:[PartnerService],
})
export class PartnerModule {}
