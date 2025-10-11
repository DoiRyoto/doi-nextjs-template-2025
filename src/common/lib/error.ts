/**
 * データフェッチ時のエラー型定義
 */

/**
 * エラーの種類
 */
export enum ErrorType {
  /** ネットワークエラー */
  NETWORK = "NETWORK",
  /** バリデーションエラー */
  VALIDATION = "VALIDATION",
  /** 認証エラー */
  AUTHENTICATION = "AUTHENTICATION",
  /** 認可エラー */
  AUTHORIZATION = "AUTHORIZATION",
  /** サーバーエラー */
  SERVER = "SERVER",
  /** クライアントエラー */
  CLIENT = "CLIENT",
  /** タイムアウトエラー */
  TIMEOUT = "TIMEOUT",
  /** 不明なエラー */
  UNKNOWN = "UNKNOWN",
}

/**
 * アプリケーションエラーの基底クラス
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly type: ErrorType,
    public readonly statusCode?: number,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "AppError";
  }

  /**
   * エラーがリトライ可能かどうかを判定
   */
  isRetryable(): boolean {
    return this.type === ErrorType.NETWORK || this.type === ErrorType.TIMEOUT;
  }
}

/**
 * ネットワークエラー
 */
export class NetworkError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, ErrorType.NETWORK, undefined, details);
    this.name = "NetworkError";
  }
}

/**
 * バリデーションエラー
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, ErrorType.VALIDATION, 400, details);
    this.name = "ValidationError";
  }
}

/**
 * 認証エラー
 */
export class AuthenticationError extends AppError {
  constructor(message: string = "認証が必要です") {
    super(message, ErrorType.AUTHENTICATION, 401);
    this.name = "AuthenticationError";
  }
}

/**
 * 認可エラー
 */
export class AuthorizationError extends AppError {
  constructor(message: string = "この操作を実行する権限がありません") {
    super(message, ErrorType.AUTHORIZATION, 403);
    this.name = "AuthorizationError";
  }
}

/**
 * サーバーエラー
 */
export class ServerError extends AppError {
  constructor(message: string, statusCode: number = 500, details?: unknown) {
    super(message, ErrorType.SERVER, statusCode, details);
    this.name = "ServerError";
  }
}

/**
 * クライアントエラー
 */
export class ClientError extends AppError {
  constructor(message: string, statusCode: number = 400, details?: unknown) {
    super(message, ErrorType.CLIENT, statusCode, details);
    this.name = "ClientError";
  }
}

/**
 * HTTPステータスコードに基づいてエラーを生成
 */
export function createErrorFromStatus(
  statusCode: number,
  message: string,
  details?: unknown
): AppError {
  switch (statusCode) {
    case 401:
      return new AuthenticationError(message);
    case 403:
      return new AuthorizationError(message);
    case 400:
    case 404:
      return new ClientError(message, statusCode, details);
    case 500:
    case 502:
    case 503:
    case 504:
      return new ServerError(message, statusCode, details);
    default:
      if (statusCode >= 400 && statusCode < 500) {
        return new ClientError(message, statusCode, details);
      }
      if (statusCode >= 500) {
        return new ServerError(message, statusCode, details);
      }
      return new AppError(message, ErrorType.UNKNOWN, statusCode, details);
  }
}

/**
 * エラーからユーザー向けメッセージを生成
 */
export function getUserFriendlyMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "予期しないエラーが発生しました";
}
