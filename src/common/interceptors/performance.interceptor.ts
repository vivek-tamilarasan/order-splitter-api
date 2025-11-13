import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { v4 as uuidv4 } from "uuid";
import { Request, Response } from "express";

@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const requestId = uuidv4();
    request["requestId"] = requestId;
    response.setHeader("X-Request-ID", requestId);

    const startTime = Date.now();
    const { method, url } = request;

    return (
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      next
        .handle()
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        .pipe(
          // eslint-disable-next-line @typescript-eslint/no-unsafe-call
          tap({
            next: () => {
              const responseTime = Date.now() - startTime;
              const { statusCode } = response;
              this.logger.log(
                `[${requestId}] ${method} ${url} ${statusCode} - ${responseTime}ms`,
              );
            },
            error: (error: unknown) => {
              const responseTime = Date.now() - startTime;
              const status =
                error && typeof error === "object" && "status" in error
                  ? (error.status as number)
                  : 500;
              const message =
                error && typeof error === "object" && "message" in error
                  ? (error.message as string)
                  : "Unknown error";
              this.logger.error(
                `[${requestId}] ${method} ${url} ${status} - ${responseTime}ms - ${message}`,
              );
            },
          }),
        )
    );
  }
}
