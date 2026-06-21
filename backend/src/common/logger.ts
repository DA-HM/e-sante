import { ConfigService } from '@nestjs/config';
import { format, transports, addColors } from 'winston';
import type TransportStream from 'winston-transport';
import { WinstonModule } from 'nest-winston';
import type { WinstonModuleOptions } from 'nest-winston';

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'cyan',
  debug: 'white',
  http: 'magenta',
  verbose: 'gray',
};

addColors(colors);

const customFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.colorize({ all: true }),
  format.printf(({ timestamp, level, message, stack, context, ...meta }) => {
    let log = `${timestamp} [${level}]`;
    
    if (context) {
      log += ` [${context}]`;
    }
    
    log += `: ${message}`;
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    if (Object.keys(meta).length > 0) {
      log += `\n${JSON.stringify(meta, null, 2)}`;
    }
    
    return log;
  }),
);

export const createLoggerOptions = (): WinstonModuleOptions => {
  const configService = new ConfigService();
  const isDevelopment = configService.get('NODE_ENV') === 'development';
  const isProduction = configService.get('NODE_ENV') === 'production';

  const transportsArray: TransportStream[] = [
    // Console transport for development
    new transports.Console({
      level: isDevelopment ? 'debug' : 'info',
      format: customFormat,
      handleExceptions: true,
      handleRejections: true,
    }),
  ];

  if (isProduction) {
    transportsArray.push(
      new transports.File({
        filename: 'logs/error.log',
        level: 'error',
        format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
        handleExceptions: true,
        handleRejections: true,
      }),
      new transports.File({
        filename: 'logs/combined.log',
        format: format.combine(format.timestamp(), format.errors({ stack: true }), format.json()),
      }),
    );
  }

  return {
    level: isDevelopment ? 'debug' : 'info',
    format: customFormat,
    transports: transportsArray,
    exitOnError: false,
    silent: false,
  };
};

export const createLogger = () => WinstonModule.createLogger(createLoggerOptions());

export class LoggerService {
  private logger: any;

  constructor() {
    this.logger = WinstonModule.createLogger(createLoggerOptions());
  }

  // Standard logging methods
  info(message: string, context?: string, meta?: any) {
    this.logger.info(message, { context, ...meta });
  }

  error(message: string, trace?: string, context?: string, meta?: any) {
    this.logger.error(message, { 
      context, 
      stack: trace,
      ...meta 
    });
  }

  warn(message: string, context?: string, meta?: any) {
    this.logger.warn(message, { context, ...meta });
  }

  debug(message: string, context?: string, meta?: any) {
    this.logger.debug(message, { context, ...meta });
  }

  verbose(message: string, context?: string, meta?: any) {
    this.logger.verbose(message, { context, ...meta });
  }

  // Specialized logging methods
  http(message: string, meta?: any) {
    this.logger.http(message, { service: 'http', ...meta });
  }

  audit(action: string, userId?: string, resource?: string, meta?: any) {
    this.logger.info(`AUDIT: ${action}`, {
      service: 'audit',
      userId,
      resource,
      action,
      ...meta,
    });
  }

  security(message: string, meta?: any) {
    this.logger.warn(`SECURITY: ${message}`, {
      service: 'security',
      ...meta,
    });
  }

  performance(operation: string, duration: number, meta?: any) {
    this.logger.info(`PERFORMANCE: ${operation} took ${duration}ms`, {
      service: 'performance',
      operation,
      duration,
      ...meta,
    });
  }

  // Database logging
  database(query: string, duration: number, meta?: any) {
    this.logger.debug(`DATABASE: ${query}`, {
      service: 'database',
      query,
      duration,
      ...meta,
    });
  }

  // API logging
  api(method: string, url: string, statusCode: number, duration: number, meta?: any) {
    this.logger.http(`${method} ${url} ${statusCode}`, {
      service: 'api',
      method,
      url,
      statusCode,
      duration,
      ...meta,
    });
  }

  // Authentication logging
  auth(action: string, success: boolean, userId?: string, email?: string, ip?: string, meta?: any) {
    this.logger.info(`AUTH: ${action}`, {
      service: 'auth',
      action,
      userId,
      email,
      ip,
      success,
      ...meta,
    });
  }

  // Business logic logging
  business(event: string, userId?: string, patientId?: string, meta?: any) {
    this.logger.info(`BUSINESS: ${event}`, {
      service: 'business',
      event,
      userId,
      patientId,
      ...meta,
    });
  }

  // System logging
  system(message: string, meta?: any) {
    this.logger.info(`SYSTEM: ${message}`, {
      service: 'system',
      ...meta,
    });
  }
}
