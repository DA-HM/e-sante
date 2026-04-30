import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { MailerService } from '@nestjs/mailer';

import { User, UserRole } from '../../users/entities/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { TokenPayload } from './interfaces/token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private mailerService: MailerService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { email, password, firstName, lastName, phone, role, specialization } = registerDto;

    // Vérifier si l'email existe déjà
    const existingUser = await this.usersRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer le nouvel utilisateur
    const user = this.usersRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      role: role || UserRole.PATIENT,
      specialization,
      isActive: false,
      emailVerificationToken: uuidv4(),
    });

    await this.usersRepository.save(user);

    // Envoyer l'email de vérification
    await this.sendVerificationEmail(user);

    return {
      success: true,
      message: 'Utilisateur créé avec succès. Veuillez vérifier votre email.',
      data: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async login(user: User) {
    if (!user.isActive) {
      throw new UnauthorizedException('Compte non activé');
    }

    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = uuidv4();

    // Sauvegarder le refresh token
    await this.usersRepository.update(user.id, {
      refreshToken,
      lastLoginAt: new Date(),
    });

    return {
      success: true,
      message: 'Connexion réussie',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          phone: user.phone,
          specialization: user.specialization,
        },
        accessToken,
        refreshToken,
        expiresIn: 3600, // 1 heure
      },
    };
  }

  async refreshToken(refreshToken: string) {
    const user = await this.usersRepository.findOne({
      where: { refreshToken },
    });

    if (!user) {
      throw new UnauthorizedException('Refresh token invalide');
    }

    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const newRefreshToken = uuidv4();

    await this.usersRepository.update(user.id, {
      refreshToken: newRefreshToken,
    });

    return {
      success: true,
      message: 'Token rafraîchi',
      data: {
        accessToken,
        refreshToken: newRefreshToken,
        expiresIn: 3600,
      },
    };
  }

  async logout(userId: string) {
    await this.usersRepository.update(userId, {
      refreshToken: null,
    });

    return {
      success: true,
      message: 'Déconnexion réussie',
    };
  }

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      select: [
        'id',
        'email',
        'firstName',
        'lastName',
        'phone',
        'role',
        'specialization',
        'isActive',
        'createdAt',
        'updatedAt',
      ],
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    return {
      success: true,
      data: user,
    };
  }

  async forgotPassword(email: string) {
    const user = await this.usersRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Email non trouvé');
    }

    const resetToken = uuidv4();
    const resetTokenExpires = new Date();
    resetTokenExpires.setHours(resetTokenExpires.getHours() + 1); // Expire dans 1 heure

    await this.usersRepository.update(user.id, {
      passwordResetToken: resetToken,
      passwordResetExpires: resetTokenExpires,
    });

    await this.sendPasswordResetEmail(user, resetToken);

    return {
      success: true,
      message: 'Email de réinitialisation envoyé',
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.usersRepository.findOne({
      where: {
        passwordResetToken: token,
        passwordResetExpires: { $gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Token invalide ou expiré');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.usersRepository.update(user.id, {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetExpires: null,
    });

    return {
      success: true,
      message: 'Mot de passe réinitialisé',
    };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Mot de passe actuel incorrect');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await this.usersRepository.update(userId, {
      password: hashedNewPassword,
    });

    return {
      success: true,
      message: 'Mot de passe changé',
    };
  }

  async verifyEmail(token: string) {
    const user = await this.usersRepository.findOne({
      where: { emailVerificationToken: token },
    });

    if (!user) {
      throw new BadRequestException('Token de vérification invalide');
    }

    await this.usersRepository.update(user.id, {
      isActive: true,
      emailVerificationToken: null,
      emailVerifiedAt: new Date(),
    });

    return {
      success: true,
      message: 'Email vérifié avec succès',
    };
  }

  async resendVerification(email: string) {
    const user = await this.usersRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Email non trouvé');
    }

    if (user.isActive) {
      throw new BadRequestException('Email déjà vérifié');
    }

    const verificationToken = uuidv4();

    await this.usersRepository.update(user.id, {
      emailVerificationToken: verificationToken,
    });

    await this.sendVerificationEmail(user);

    return {
      success: true,
      message: 'Email de vérification renvoyé',
    };
  }

  private async sendVerificationEmail(user: User) {
    try {
      await this.mailerService.sendMail({
        to: user.email,
        subject: 'Vérification de votre email - E-Santé Niger',
        template: 'verification-email',
        context: {
          firstName: user.firstName,
          verificationUrl: `${process.env.FRONTEND_URL}/verify-email?token=${user.emailVerificationToken}`,
        },
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email de vérification:', error);
    }
  }

  private async sendPasswordResetEmail(user: User, token: string) {
    try {
      await this.mailerService.sendMail({
        to: user.email,
        subject: 'Réinitialisation de votre mot de passe - E-Santé Niger',
        template: 'password-reset',
        context: {
          firstName: user.firstName,
          resetUrl: `${process.env.FRONTEND_URL}/reset-password?token=${token}`,
        },
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'email de réinitialisation:', error);
    }
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersRepository.findOne({
      where: { email },
    });

    if (user && await bcrypt.compare(password, user.password)) {
      return user;
    }

    return null;
  }
}
