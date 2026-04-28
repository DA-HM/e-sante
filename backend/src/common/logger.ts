import { WinstonModule } from 'nest-winston';
import { ConfigService } from '@nestjs/config';
import { format, transports, addColors } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import 'winston-daily-rotate-file';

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

export const createLogger = () => {
  const configService = new ConfigService();
  const isDevelopment = configService.get('NODE_ENV') === 'development';
  const isProduction = configService.get('NODE_ENV') === 'production';

  const transportsArray = [
    // Console transport for development
    new transports.Console({
      level: isDevelopment ? 'debug' : 'info',
      format: customFormat,
      handleExceptions: true,
      handleRejections: true,
    }),
  ];

  // File transports for production
  if (isProduction) {
    // Error log file
    transportsArray.push(
      new DailyRotateFile({
        filename: 'logs/error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        format: format.combine(
          format.timestamp(),
          format.errors({ stack: true }),
          format.json(),
        ),
        handleExceptions: true,
        handleRejections: true,
        maxSize: '20m',
        maxFiles: '14d',
      }),
    );

    // Combined log file
    transportsArray.push(
      new DailyRotateFile({
        filename: 'logs/combined-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        format: format.combine(
          format.timestamp(),
          format.errors({ stack: true }),
          format.json(),
        ),
        maxSize: '20m',
        maxFiles: '14d',
      }),
    );

    // Audit log file (for security events)
    transportsArray.push(
      new DailyRotateFile({
        filename: 'logs/audit-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        level: 'info',
        format: format.combine(
          format.timestamp(),
          format.json(),
        ),
        maxSize: '20m',
        maxFiles: '30d',
        defaultMeta: { service: 'audit' },
      }),
    );

    // Performance log file
    transportsArray.push(
      new DailyRotateFile({
        filename: 'logs/performance-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        level: 'info',
        format: format.combine(
          format.timestamp(),
          format.json(),
        ),
        maxSize: '20m',
        maxFiles: '7d',
        defaultMeta: { service: 'performance' },
      }),
    );
  }

  return WinstonModule.createLogger({
    level: isDevelopment ? 'debug' : 'info',
    format: customFormat,
    transports: transportsArray,
    exitOnError: false,
    silent: false,
  });
};

export class LoggerService {
  private logger: any;

  constructor() {
    this.logger = createLogger();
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
  auth(action: string, userId?: string, email?: string, ip?: string, success: boolean, meta?: any) {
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
