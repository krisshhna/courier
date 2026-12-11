import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Logger } from '@nestjs/common';
import { catchError, finalize, Observable, tap, throwError } from 'rxjs';

@Injectable()
export class LogInterceptor implements NestInterceptor {
  public logger = new Logger(LogInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const startTime = Date.now();
    const requestId = req.headers['x-request-id'] || 'N/A';

    this.logger.log(`REQUEST: ${req.method} ${req.url}`);

    return next.handle().pipe(
      tap((data)=>{
        this.logger.log(`RESPONSE: ${req.method} ${req.url}`);
      }),
      catchError((error) => {
        this.logger.error(
          `ERROR: ${req.method} ${req.url} - ${error.message}`,
          error.stack
        );
        return throwError(() => error);
      }),
      finalize(()=>{
        this.logger.log(`Done: ${req.method} ${req.url} - StatusCode ${res.statusCode}`);
      })
    )
  }
}
