import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, headers, query, params } = request;
    const now = Date.now();

    this.logger.log(
      `Incoming Request: ${method} ${url}`,
      JSON.stringify({
        body: this.sanitizeBody(body),
        headers: this.sanitizeHeaders(headers),
        query,
        params,
      }),
    );

    return next
      .handle()
      .pipe(
        tap({
          next: (response) => {
            const duration = Date.now() - now;
            this.logger.log(
              `Outgoing Response: ${method} ${url} - ${duration}ms`,
              JSON.stringify({
                response: this.sanitizeResponse(response),
                duration,
              }),
            );
          },
          error: (error) => {
            const duration = Date.now() - now;
            this.logger.error(
              `Request Error: ${method} ${url} - ${duration}ms`,
              JSON.stringify({
                error: error.message,
                stack: error.stack,
                duration,
              }),
            );
          },
        }),
      );
  }

  private sanitizeBody(body: any): any {
    if (!body) return body;
    
    const sanitized = { ...body };
    
    // Remove sensitive data
    if (sanitized.password) sanitized.password = '[REDACTED]';
    if (sanitized.token) sanitized.token = '[REDACTED]';
    if (sanitized.apiKey) sanitized.apiKey = '[REDACTED]';
    if (sanitized.secret) sanitized.secret = '[REDACTED]';
    
    return sanitized;
  }

  private sanitizeHeaders(headers: any): any {
    if (!headers) return headers;
    
    const sanitized = { ...headers };
    
    // Remove sensitive headers
    if (sanitized.authorization) sanitized.authorization = '[REDACTED]';
    if (sanitized['x-api-key']) sanitized['x-api-key'] = '[REDACTED]';
    if (sanitized.cookie) sanitized.cookie = '[REDACTED]';
    
    return sanitized;
  }

  private sanitizeResponse(response: any): any {
    if (!response) return response;
    
    // Remove sensitive data from response if needed
    if (response.token) {
      return {
        ...response,
        token: '[REDACTED]',
      };
    }
    
    return response;
  }
}
