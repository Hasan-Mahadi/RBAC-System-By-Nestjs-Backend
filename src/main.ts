import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Test database connection
  const dataSource = app.get(DataSource);
  try {
    await dataSource.query('SELECT 1');
    logger.log('✅ Database connection established successfully');
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    process.exit(1);
  }

  // Global prefix
  app.setGlobalPrefix(configService.get('app.apiPrefix'));

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  const port = configService.get('port');
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}/${configService.get('app.apiPrefix')}`);
  logger.log(`📊 Database: ${configService.get('database.database')} @ ${configService.get('database.host')}:${configService.get('database.port')}`);
}

bootstrap();