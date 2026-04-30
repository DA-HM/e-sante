import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserRole } from '@e-sante/shared';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findByIdOrFail(id: string): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }
    return user;
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }

  async update(id: string, userData: Partial<User>): Promise<User> {
    await this.userRepository.update(id, userData);
    return this.findByIdOrFail(id);
  }

  async findByRole(role: UserRole): Promise<User[]> {
    return this.userRepository.find({ where: { role } });
  }

  async findByCenter(centerId: string): Promise<User[]> {
    return this.userRepository.find({ where: { centerId } });
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, { lastLoginAt: new Date() });
  }

  async incrementFailedLoginAttempts(id: string): Promise<void> {
    await this.userRepository.increment({ id }, 'failedLoginAttempts', 1);
  }

  async resetFailedLoginAttempts(id: string): Promise<void> {
    await this.userRepository.update(id, { failedLoginAttempts: 0 });
  }

  async lockAccount(id: string, until: Date): Promise<void> {
    await this.userRepository.update(id, { lockedUntil: until });
  }

  async verifyEmail(id: string): Promise<void> {
    await this.userRepository.update(id, { 
      isEmailVerified: true, 
      emailVerifiedAt: new Date() 
    });
  }

  async toggleMfa(id: string, enabled: boolean): Promise<void> {
    await this.userRepository.update(id, { mfaEnabled: enabled });
  }

  async setMfaSecret(id: string, secret: string): Promise<void> {
    await this.userRepository.update(id, { mfaSecret: secret });
  }

  async findAll(options?: { skip?: number; take?: number }): Promise<[User[], number]> {
    return this.userRepository.findAndCount({
      skip: options?.skip,
      take: options?.take,
      order: { createdAt: 'DESC' },
    });
  }

  // Alias pour compatibilité
  async findOne(id: string): Promise<User | null> {
    return this.findById(id);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    // Import bcrypt pour comparer les mots de passe
    const bcrypt = await import('bcrypt');
    return bcrypt.compare(password, user.password);
  }

  async enableMfa(id: string): Promise<void> {
    await this.toggleMfa(id, true);
  }

  async disableMfa(id: string): Promise<void> {
    await this.toggleMfa(id, false);
    await this.userRepository.update(id, { mfaSecret: null });
  }

  async changePassword(id: string, newPassword: string): Promise<void> {
    const bcrypt = await import('bcrypt');
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await this.userRepository.update(id, { password: hashedPassword });
  }
}
