import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../entities/user.entity';
import { UserRole } from '@e-sante/shared';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { Logger } from '@nestjs/common';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {}

  async create(userData: Partial<User>): Promise<User> {
    try {
      // Vérifier si l'email existe déjà
      const existingEmail = await this.userRepository.findOne({
        where: { email: userData.email },
      });

      if (existingEmail) {
        throw new ConflictException('Un utilisateur avec cet email existe déjà');
      }

      // Hasher le mot de passe
      const saltRounds = this.configService.get<number>('security.bcryptRounds');
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      // Créer l'utilisateur
      const user = this.userRepository.create({
        ...userData,
        password: hashedPassword,
        isActive: true,
        emailVerified: false,
        failedLoginAttempts: 0,
      });

      const savedUser = await this.userRepository.save(user);

      this.logger.log(`Utilisateur créé avec succès: ${savedUser.email}`);
      return savedUser;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de l'utilisateur: ${error.message}`);
      throw error;
    }
  }

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
    role?: UserRole,
    isActive?: boolean,
  ): Promise<{ users: User[]; total: number; page: number; limit: number; totalPages: number }> {
    const skip = (page - 1) * limit;
    
    const where: any = {};
    
    if (search) {
      where.firstName = Like(`%${search}%`);
    }
    
    if (role) {
      where.role = role;
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [users, total] = await this.userRepository.findAndCount({
      where,
      relations: ['healthCenter'],
      skip,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });

    const totalPages = Math.ceil(total / limit);

    return {
      users,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['healthCenter', 'nfcCards'],
    });

    if (!user) {
      throw new NotFoundException(`Utilisateur avec l'ID ${id} non trouvé`);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['healthCenter'],
    });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      select: [
        'id',
        'email',
        'password',
        'firstName',
        'lastName',
        'role',
        'isActive',
        'emailVerified',
        'mfaEnabled',
        'failedLoginAttempts',
        'lockedUntil',
        'lastLoginAt',
        'createdAt',
      ],
    });
  }

  async update(id: string, updateData: Partial<User>): Promise<User> {
    try {
      // Si le mot de passe est fourni, le hasher
      if (updateData.password) {
        const saltRounds = this.configService.get<number>('security.bcryptRounds');
        updateData.password = await bcrypt.hash(updateData.password, saltRounds);
      }

      await this.userRepository.update(id, updateData);
      
      const updatedUser = await this.findOne(id);
      
      this.logger.log(`Utilisateur mis à jour: ${updatedUser.email}`);
      return updatedUser;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de l'utilisateur ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const user = await this.findOne(id);
      await this.userRepository.remove(user);
      
      this.logger.log(`Utilisateur supprimé: ${user.email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de l'utilisateur ${id}: ${error.message}`);
      throw error;
    }
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmailWithPassword(email);
    
    if (!user) {
      return null;
    }

    if (!user.isActive) {
      throw new BadRequestException('Ce compte a été désactivé');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new BadRequestException('Ce compte est temporairement verrouillé');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      await this.incrementFailedLoginAttempts(user.id);
      return null;
    }

    // Réinitialiser les tentatives échouées en cas de succès
    await this.resetFailedLoginAttempts(user.id);
    
    return user;
  }

  async incrementFailedLoginAttempts(userId: string): Promise<void> {
    const maxAttempts = this.configService.get<number>('security.maxLoginAttempts');
    const lockoutDuration = this.configService.get<number>('security.loginAttemptTimeout');
    
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user) return;

    const newAttempts = (user.failedLoginAttempts || 0) + 1;
    
    const updateData: Partial<User> = {
      failedLoginAttempts: newAttempts,
    };

    // Verrouiller le compte si le nombre maximal de tentatives est atteint
    if (newAttempts >= maxAttempts) {
      updateData.lockedUntil = new Date(Date.now() + lockoutDuration * 1000);
      this.logger.warn(`Compte verrouillé pour l'utilisateur ${user.email} après ${newAttempts} tentatives échouées`);
    }

    await this.userRepository.update(userId, updateData);
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
  }

  async updateLastLogin(userId: string, ip?: string, userAgent?: string): Promise<void> {
    await this.userRepository.update(userId, {
      lastLoginAt: new Date(),
      lastLoginIp: ip,
      lastLoginUserAgent: userAgent,
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'password'],
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    
    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Le mot de passe actuel est incorrect');
    }

    const saltRounds = this.configService.get<number>('security.bcryptRounds');
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    await this.userRepository.update(userId, {
      password: hashedNewPassword,
      passwordResetToken: null,
      passwordResetTokenExpiresAt: null,
    });

    this.logger.log(`Mot de passe changé pour l'utilisateur ${userId}`);
  }

  async generatePasswordResetToken(email: string): Promise<string> {
    const user = await this.findByEmail(email);
    
    if (!user) {
      throw new NotFoundException('Aucun utilisateur trouvé avec cet email');
    }

    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    await this.userRepository.update(user.id, {
      passwordResetToken: token,
      passwordResetTokenExpiresAt: expiresAt,
    });

    this.logger.log(`Token de réinitialisation généré pour l'utilisateur ${email}`);
    return token;
  }

  async validatePasswordResetToken(token: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: {
        passwordResetToken: token,
        passwordResetTokenExpiresAt: MoreThan(new Date()),
      },
    });

    if (!user) {
      return null;
    }

    return user;
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await this.validatePasswordResetToken(token);
    
    if (!user) {
      throw new BadRequestException('Token de réinitialisation invalide ou expiré');
    }

    const saltRounds = this.configService.get<number>('security.bcryptRounds');
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    await this.userRepository.update(user.id, {
      password: hashedPassword,
      passwordResetToken: null,
      passwordResetTokenExpiresAt: null,
    });

    this.logger.log(`Mot de passe réinitialisé pour l'utilisateur ${user.email}`);
  }

  async enableMFA(userId: string, secret: string): Promise<void> {
    await this.userRepository.update(userId, {
      mfaEnabled: true,
      mfaSecret: secret,
    });

    this.logger.log(`MFA activé pour l'utilisateur ${userId}`);
  }

  async disableMFA(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      mfaEnabled: false,
      mfaSecret: null,
    });

    this.logger.log(`MFA désactivé pour l'utilisateur ${userId}`);
  }

  async verifyEmail(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });

    this.logger.log(`Email vérifié pour l'utilisateur ${userId}`);
  }

  async deactivateUser(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      isActive: false,
    });

    this.logger.log(`Utilisateur désactivé: ${userId}`);
  }

  async activateUser(userId: string): Promise<void> {
    await this.userRepository.update(userId, {
      isActive: true,
    });

    this.logger.log(`Utilisateur activé: ${userId}`);
  }

  async getUsersByRole(role: UserRole): Promise<User[]> {
    return this.userRepository.find({
      where: { role, isActive: true },
      relations: ['healthCenter'],
      order: {
        firstName: 'ASC',
        lastName: 'ASC',
      },
    });
  }

  async getUsersByHealthCenter(healthCenterId: string): Promise<User[]> {
    return this.userRepository.find({
      where: { healthCenterId, isActive: true },
      relations: ['healthCenter'],
      order: {
        firstName: 'ASC',
        lastName: 'ASC',
      },
    });
  }

  async getActiveUsersCount(): Promise<number> {
    return this.userRepository.count({
      where: { isActive: true },
    });
  }

  async getUsersCountByRole(): Promise<{ [key in UserRole]: number }> {
    const result = await this.userRepository
      .createQueryBuilder('user')
      .select('user.role', 'COUNT(*)', 'count')
      .groupBy('user.role')
      .getRawMany();

    const counts = {} as { [key in UserRole]: number };
    
    for (const item of result) {
      counts[item.user_role] = parseInt(item.count);
    }

    return counts;
  }

  async searchUsers(query: string, limit = 10): Promise<User[]> {
    return this.userRepository.find({
      where: [
        { firstName: Like(`%${query}%`) },
        { lastName: Like(`%${query}%`) },
        { email: Like(`%${query}%`) },
      ],
      relations: ['healthCenter'],
      take: limit,
      order: {
        firstName: 'ASC',
        lastName: 'ASC',
      },
    });
  }

  async updateUserProfile(userId: string, profileData: Partial<User>): Promise<User> {
    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'avatar',
      'profilePicture',
      'preferredLanguage',
      'timezone',
    ];

    const filteredData: Partial<User> = {};
    
    for (const field of allowedFields) {
      if (profileData[field] !== undefined) {
        filteredData[field] = profileData[field];
      }
    }

    return this.update(userId, filteredData);
  }

  async getUsersWithExpiringPasswords(days = 7): Promise<User[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return this.userRepository.find({
      where: {
        lastLoginAt: LessThan(cutoffDate),
        isActive: true,
      },
      select: ['id', 'email', 'firstName', 'lastName', 'lastLoginAt'],
    });
  }

  async getInactiveUsers(days = 30): Promise<User[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return this.userRepository.find({
      where: {
        lastLoginAt: LessThan(cutoffDate),
        isActive: true,
      },
      select: ['id', 'email', 'firstName', 'lastName', 'lastLoginAt'],
    });
  }

  async getUserStats(): Promise<any> {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.getActiveUsersCount();
    const usersByRole = await this.getUsersCountByRole();
    const recentUsers = await this.userRepository.count({
      where: {
        createdAt: MoreThan(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)), // 30 jours
      },
    });

    return {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      usersByRole,
      recentUsers,
      activationRate: totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0,
    };
  }
}
