import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

export interface AuditLogEntry {
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
  result: 'SUCCESS' | 'FAILURE';
  errorMessage?: string;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor() {}

  async log(entry: AuditLogEntry): Promise<void> {
    const logEntry = {
      ...entry,
      timestamp: entry.timestamp || new Date(),
    };

    this.logger.log(`AUDIT: ${JSON.stringify(logEntry)}`);
  }

  async logAccess(
    userId: string,
    resource: string,
    resourceId: string,
    action: string,
    details?: Record<string, any>,
  ): Promise<void> {
    await this.log({
      userId,
      action,
      resource,
      resourceId,
      details,
      timestamp: new Date(),
      result: 'SUCCESS',
    });
  }

  async logAuth(
    userId: string | undefined,
    action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAILED' | 'TOKEN_REFRESH' | 'MFA_ATTEMPT',
    result: 'SUCCESS' | 'FAILURE',
    details?: Record<string, any>,
    errorMessage?: string,
  ): Promise<void> {
    await this.log({
      userId,
      action,
      resource: 'AUTH',
      details,
      timestamp: new Date(),
      result,
      errorMessage,
    });
  }

  async logDataModification(
    userId: string,
    resource: string,
    resourceId: string,
    action: 'CREATE' | 'UPDATE' | 'DELETE',
    changes?: Record<string, { old: any; new: any }>,
  ): Promise<void> {
    await this.log({
      userId,
      action,
      resource,
      resourceId,
      details: { changes },
      timestamp: new Date(),
      result: 'SUCCESS',
    });
  }
}
