import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { HttpExceptionFilter } from './common/http-exception/http-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.setGlobalPrefix('api/v1/');
  
  app.enableCors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.useGlobalFilters(new HttpExceptionFilter);

  await app.listen(process.env.PORT ?? 3000);
  console.log(`The port is running on ${process.env.PORT} port`);
  console.log('The prefix is api/v1/');
}
await bootstrap();
