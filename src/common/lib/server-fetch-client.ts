import { cookies } from 'next/headers';

import { type z } from 'zod';

import { createErrorFromStatus, NetworkError, ValidationError } from './error';

// サーバーサイド用の型安全なfetchクライアント
export async function serverTypedFetch<T>(
  url: string,
  schema: z.ZodSchema<T>,
  options?: RequestInit
): Promise<T> {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    // サーバーサイドでは相対URLを絶対URLに変換
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}${url}`;

    const response = await fetch(fullUrl, {
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = createErrorFromStatus(
        response.status,
        `HTTP error! status: ${response.status}`
      );
      throw error;
    }

    const text = await response.text();
    let jsonData: unknown;

    try {
      jsonData = JSON.parse(text);
    } catch {
      const error = createErrorFromStatus(
        response.status,
        `Invalid JSON response: ${text.slice(0, 100)}`,
        text
      );
      throw error;
    }

    // Zodでバリデーション
    const result = schema.safeParse(jsonData);

    if (!result.success) {
      console.error('API Response validation failed:', {
        url,
        status: response.status,
        data: jsonData,
        errors: result.error.issues,
      });

      throw new ValidationError(
        `API Response validation failed: ${result.error.issues
          .map((e) => `${e.path.join('.')}: ${e.message}`)
          .join(', ')}`,
        { response: jsonData, errors: result.error.issues }
      );
    }

    return result.data;
  } catch (error) {
    // 既知のエラー型はそのままスロー
    if (error instanceof ValidationError) {
      throw error;
    }

    // ネットワークエラー
    throw new NetworkError(
      `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      error
    );
  }
}

// サーバーサイド用のGETリクエストヘルパー
export async function serverTypedGet<T>(url: string, schema: z.ZodSchema<T>): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: 'GET',
  });
}

// サーバーサイド用のPOSTリクエストヘルパー
export async function serverTypedPost<T>(
  url: string,
  schema: z.ZodSchema<T>,
  data?: unknown
): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  });
}

// サーバーサイド用のPATCHリクエストヘルパー
export async function serverTypedPatch<T>(
  url: string,
  schema: z.ZodSchema<T>,
  data?: unknown
): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: 'PATCH',
    body: data ? JSON.stringify(data) : undefined,
  });
}

// サーバーサイド用のDELETEリクエストヘルパー
export async function serverTypedDelete<T>(url: string, schema: z.ZodSchema<T>): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: 'DELETE',
  });
}