import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import type { TestLogger } from '@core/logger';

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface ApiResult<T> {
  status: number;
  ok: boolean;
  body: T;
  headers: Record<string, string>;
  durationMs: number;
}

interface RequestOptions<T> {
  data?: unknown;
  params?: Record<string, string | number | undefined>;
  schema?: z.ZodType<T>;
}

/**
 * Base HTTP client. Adds the bearer token, logs every call, times it and validates successful
 * bodies against their schema, so a broken contract fails at the API layer with a clear message.
 */
export class HttpClient {
  private token?: string;

  constructor(
    private readonly request: APIRequestContext,
    private readonly logger?: TestLogger,
  ) {}

  get authToken(): string | undefined {
    return this.token;
  }

  setToken(token: string | undefined): void {
    this.token = token;
  }

  protected async send<T>(method: Method, url: string, opts: RequestOptions<T> = {}): Promise<ApiResult<T>> {
    const params = Object.fromEntries(
      Object.entries(opts.params ?? {}).filter(([, v]) => v !== undefined && v !== ''),
    ) as Record<string, string | number>;
    const started = Date.now();
    const res: APIResponse = await this.request.fetch(url, {
      method,
      params,
      data: opts.data,
      headers: this.token ? { Authorization: `Bearer ${this.token}` } : {},
    });
    const durationMs = Date.now() - started;
    const json: unknown = await res.json().catch(() => ({}));

    this.logger?.info(`${method} ${url} -> ${res.status()} (${durationMs} ms)`, {
      params: Object.keys(params).length ? params : undefined,
      request: opts.data,
      response: json,
    });

    const body = res.ok() && opts.schema ? opts.schema.parse(json) : (json as T);
    return { status: res.status(), ok: res.ok(), body, headers: res.headers(), durationMs };
  }
}
