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
export class AuditLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditLogInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, body, user } = request;
    const userAgent = request.get('user-agent') || '';
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          const responseTime = Date.now() - startTime;
          this.logger.log({
            type: 'audit',
            timestamp: new Date().toISOString(),
            user: user?.id || 'anonymous',
            action: `${method} ${url}`,
            status: 'success',
            ip,
            userAgent,
            responseTime: `${responseTime}ms`,
            requestBody: this.sanitizeData(body),
            responseData: this.sanitizeData(data),
          });
        },
        error: (error) => {
          const responseTime = Date.now() - startTime;
          this.logger.error({
            type: 'audit',
            timestamp: new Date().toISOString(),
            user: user?.id || 'anonymous',
            action: `${method} ${url}`,
            status: 'error',
            ip,
            userAgent,
            responseTime: `${responseTime}ms`,
            requestBody: this.sanitizeData(body),
            error: error.message,
          });
        },
      }),
    );
  }

  private sanitizeData(data: any): any {
    if (!data) return data;
    
    // Remove sensitive information
    const sanitized = { ...data };
    if (sanitized.password) delete sanitized.password;
    if (sanitized.token) delete sanitized.token;
    if (sanitized.refreshToken) delete sanitized.refreshToken;
    
    return sanitized;
  }
}