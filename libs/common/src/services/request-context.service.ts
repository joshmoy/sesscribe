import { Injectable } from "@nestjs/common";
import { AsyncLocalStorage } from "async_hooks";

interface RequestContextStore {
  requestId: string;
}

@Injectable()
export class RequestContextService {
  private readonly asyncLocalStorage = new AsyncLocalStorage<RequestContextStore>();

  run(store: RequestContextStore, callback: () => void): void {
    this.asyncLocalStorage.run(store, callback);
  }

  getRequestId(): string | undefined {
    return this.asyncLocalStorage.getStore()?.requestId;
  }
}
