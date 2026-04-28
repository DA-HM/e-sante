import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { BullModule } from '@nestjs/bull';

// Modules
import { DatabaseModule } from '../../libs/database/database.module';
import { SecurityModule } from '../../libs/security/security.module';
import { ValidationModule } from '../../libs/validation/validation.module';
import { MessagingModule } from '../../libs/messaging/messaging.module';
import { NotificationsLibModule } from '../../libs/notifications-lib/notifications-lib.module';

// Controllers
import { AuthController } from './controllers/auth.controller';
import { UserController } from './controllers/user.controller';
import { MfaController } from './controllers/mfa.controller';
import { PasswordController } from './controllers/password.controller';

// Services
import { AuthService } from './services/auth.service';
import { TokenService } from './services/token.service';
import { MfaService } from './services/mfa.service';
import { PasswordService } from './services/password.service';
import { EmailVerificationService } from './services/email-verification.service';

// Strategies
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { GoogleStrategy } from './strategies/google.strategy';

// Guards
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { MfaGuard } from './guards/mfa.guard';

// Decorators
import { Roles } from './decorators/roles.decorator';
import { Public } from './decorators/public.decorator';

// DTOs
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { EnableMfaDto } from './dto/enable-mfa.dto';
import { VerifyMfaDto } from './dto/verify-mfa.dto';

@Module({
  imports: [
    // Configuration
    ConfigModule,
    
    // Database and Core Modules
    DatabaseModule,
    SecurityModule,
    ValidationModule,
    MessagingModule,
    NotificationsLibModule,
    
    // Authentication
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService) => ({
        secret: configService.get<string>('jwt.secret'),
        signOptions: {
          expiresIn: configService.get<string>('jwt.expiresIn'),
          issuer: 'e-sante-niger',
          audience: 'e-sante-niger-api',
        },
        verifyOptions: {
          issuer: 'e-sante-niger',
          audience: 'e-sante-niger-api',
        },
      }),
      inject: [ConfigService],
    }),
    
    // Rate Limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService) => [
        {
          ttl: 60000, // 1 minute
          limit: 5, // 5 tentatives de connexion par minute
          skipIf: () => process.env.NODE_ENV === 'development',
        },
        {
          ttl: 3600000, // 1 heure
          limit: 10, // 10 tentatives de réinitialisation par heure
          skipIf: () => process.env.NODE_ENV === 'development',
        },
      ],
      inject: [ConfigService],
    }),
    
    // Queues
    BullModule.registerQueue({
      name: 'auth-emails',
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    }),
    
    BullModule.registerQueue({
      name: 'auth-sms',
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    }),
  ],
  controllers: [
    AuthController,
    UserController,
    MfaController,
    PasswordController,
  ],
  providers: [
    // Services
    AuthService,
    TokenService,
    MfaService,
    PasswordService,
    EmailVerificationService,
    
    // Strategies
    JwtStrategy,
    LocalStrategy,
    GoogleStrategy,
    
    // Guards
    JwtAuthGuard,
    LocalAuthGuard,
    RolesGuard,
    MfaGuard,
    
    // Decorators
    Roles,
    Public,
  ],
  exports: [
    // Services
    AuthService,
    TokenService,
    MfaService,
    PasswordService,
    EmailVerificationService,
    
    // Guards
    JwtAuthGuard,
    LocalAuthGuard,
    RolesGuard,
    MfaGuard,
    
    // Strategies
    JwtStrategy,
    LocalStrategy,
    GoogleStrategy,
    
    // Decorators
    Roles,
    Public,
  ],
})
export class AuthModule {}
