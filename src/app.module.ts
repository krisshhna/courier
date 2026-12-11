import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { PartnerModule } from './module/partner/partner.module.js';
import { OrdersModule } from './module/orders/orders.module.js';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ResponseInterceptor } from './common/response/response.interceptor.js';
import { LogInterceptor } from './common/log/log.interceptor.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({isGlobal:true}),
    MongooseModule.forRoot(`${process.env.DBPORT}`),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'courier-api',
    }),
    PartnerModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {provide:APP_INTERCEPTOR, useClass:ResponseInterceptor},
    {provide:APP_INTERCEPTOR, useClass:LogInterceptor}
  ],
})
export class AppModule {}
