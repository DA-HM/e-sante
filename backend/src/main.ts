import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { CompressionModule } from '@nestjs/compression';
import { ThrottlerModule } from '@nestjs/throttler';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Logger, ValidationPipe as NestValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { createLogger } from './common/logger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);

  // Configuration de la sécurité
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    crossOriginEmbedderPolicy: false,
  }));

  // Compression des réponses
  app.use(CompressionModule.forRoot());

  // Configuration CORS
  app.enableCors({
    origin: [
      configService.get('FRONTEND_URL', 'http://localhost:3000'),
      'http://localhost:3000',
      'https://localhost:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
    ],
  });

  // Configuration des pipes globaux
  app.useGlobalPipes(
    new NestValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      validationError: {
        target: false,
        value: false,
      },
    }),
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Configuration des filtres globaux
  app.useGlobalFilters(new AllExceptionsFilter(logger));

  // Configuration des intercepteurs globaux
  app.useGlobalInterceptors(
    new LoggingInterceptor(logger),
    new ResponseInterceptor(),
  );

  // Configuration de la documentation Swagger
  const config = new DocumentBuilder()
    .setTitle('E-Santé Niger API')
    .setDescription('API pour la plateforme de gestion centralisée des dossiers médicaux au Niger')
    .setVersion('1.0.0')
    .addTag('Auth', 'Gestion de l\'authentification')
    .addTag('Users', 'Gestion des utilisateurs')
    .addTag('Patients', 'Gestion des patients')
    .addTag('Appointments', 'Gestion des rendez-vous')
    .addTag('Prescriptions', 'Gestion des prescriptions')
    .addTag('Pharmacy', 'Gestion de la pharmacie')
    .addTag('Laboratory', 'Gestion du laboratoire')
    .addTag('NFC', 'Gestion des cartes NFC')
    .addTag('Notifications', 'Gestion des notifications')
    .addTag('Analytics', 'Analytics et rapports')
    .addTag('Files', 'Gestion des fichiers')
    .addBearerAuth()
    .addApiKey({ type: 'apiKey', name: 'X-API-KEY', in: 'header' })
    .setContact('E-Santé Niger Support', 'support@e-sante-niger.ne', 'https://e-sante-niger.ne')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3001', 'Développement')
    .addServer('https://api.e-sante-niger.ne', 'Production')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'E-Santé Niger API Documentation',
    customCss: `
      .topbar-wrapper img { content: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cGF0aCBkPSJNMCAxMmg0djRhMiAyIDAgMDEtNGgtNHoiIGZpbGw9IiMwZWE1ZmYiLz4KICA8cGF0aCBkPSJNMTQgMTBoNGEyIDIgMCAwMS00IDR6IiBmaWxsPSIjMjJjNTVjIi8+CiAgPHBhdGggZD0iTTEwIDE0aNGEyIDIgMCAwMS00IDR6IiBmaWxsPSIjZmY5ODAwIi8+CiAgPHBhdGggZD0iTTE4IDE0aDRhMiAyIDAgMDEtNCA0eiIgZmlsbD0iIzAwYTI5OSIvPgo8L3N2Zz4='); }
      .swagger-ui .topbar { background-color: #0ea5e9; }
      .swagger-ui .topbar-wrapper .download-url-wrapper .select-label { color: white; }
      .swagger-ui .topbar-wrapper .download-url-wrapper .download-url-button { background: #0284c7; }
      .swagger-ui .info .title { color: #0ea5e9; }
    `,
  });

  // Configuration du rate limiting
  app.use(
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000, // 1 minute
          limit: 100, // 100 requêtes par minute
        },
      ],
    }),
  );

  // Configuration du préfixe global
  app.setGlobalPrefix('api');

  // Configuration du port
  const port = configService.get<number>('PORT', 3001);

  await app.listen(port, () => {
    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
    logger.log(`🏥 E-Santé Niger Backend Server Started`);
    logger.log(`🌍 Environment: ${configService.get('NODE_ENV', 'development')}`);
  });

  // Gestion gracieuse de l'arrêt
  process.on('SIGTERM', () => {
    logger.log('SIGTERM signal received: closing HTTP server');
    app.close(() => {
      logger.log('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    logger.log('SIGINT signal received: closing HTTP server');
    app.close(() => {
      logger.log('HTTP server closed');
      process.exit(0);
    });
  });
}

// Gestion des erreurs non capturées
process.on('uncaughtException', (error) => {
  const logger = createLogger();
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  const logger = createLogger();
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

bootstrap().catch((error) => {
  const logger = createLogger();
  logger.error('Error during application bootstrap:', error);
  process.exit(1);
});
