import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable } from 'rxjs';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    let res = context.switchToHttp().getResponse();
    return next.handle().pipe(
      map((data)=>({
        statusCode:res.statusCode,
        result:data.result,
        message:data.message || 'Success'
      }))
    );
  }
}
