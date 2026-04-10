import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "crypto";
import { NextFunction, Request, Response } from "express";
import { RequestContextService } from "../services/request-context.service";

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(private readonly requestContextService: RequestContextService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const headerValue = req.header("x-request-id");
    const requestId = headerValue && headerValue.trim().length > 0 ? headerValue : randomUUID();

    res.setHeader("x-request-id", requestId);

    this.requestContextService.run({ requestId }, () => {
      next();
    });
  }
}
