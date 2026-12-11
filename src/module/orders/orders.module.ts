import { Module } from '@nestjs/common';
import { OrdersService } from './services/orders.service.js';
import { OrdersController } from './orders.controller.js';
import { orderFactory, Orders } from './schema/orders.schema.js';
import { MongooseModule } from '@nestjs/mongoose';
import { CourierFactory } from './factory/courier.factory.js';
import { Delhivery } from './adapter/delhivery.adapter.js';
import { UrbanBolt } from './adapter/urbanbolt.adapter.js';
import { PartnerService } from '../partner/partner.service.js';
import { HttpModule } from '@nestjs/axios';
import { TrackFactory, Tracking } from './schema/tracking.schema.js';
import { TokenManager } from './services/tokenManager.service.js';

@Module({
  imports:[
    MongooseModule.forFeature([
        {name:Orders.name, schema:orderFactory},
        {name:Tracking.name, schema:TrackFactory}
    ]),
    HttpModule
  ],
  controllers: [OrdersController],
  providers: [OrdersService, CourierFactory, Delhivery, UrbanBolt, TokenManager],
})
export class OrdersModule {}
