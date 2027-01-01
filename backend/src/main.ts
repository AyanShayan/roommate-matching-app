import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule, configure } from './app.module.js';

const app = configure(await NestFactory.create(AppModule));
if (process.env.CORS_ORIGIN) app.enableCors({ origin: process.env.CORS_ORIGIN.split(',') });
await app.listen(process.env.PORT ?? 3000);
