import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter<T> implements ExceptionFilter {
  catch(exception: T, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const req = context.getRequest();
    const res = context.getResponse();

    const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
     const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;
    const errorData = typeof exceptionResponse === 'object' && exceptionResponse !== null ? exceptionResponse as any: {};
    const message = errorData.message || (exception instanceof Error ? exception.message : 'Internal server error');
    
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      status:false, 
      statusCode:statusCode,
      path:req.url,
      error: {
        code: statusCode === 400 ? 'BAD_REQUEST' : statusCode === 401 ? 'UNAUTHORIZED' : statusCode === 404 ? 'NOT_FOUND' : 'INTERNAL_SERVER_ERROR',
        message: message || 'Something went wrong',
      },
    });
  }
}
