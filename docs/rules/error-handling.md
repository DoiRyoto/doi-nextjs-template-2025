# エラーハンドリング実装ルール

このドキュメントでは、エラーハンドリングの実装ガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [エラークラス設計](#エラークラス設計)
- [エラーハンドリングパターン](#エラーハンドリングパターン)
- [ユーザー向けメッセージ](#ユーザー向けメッセージ)
- [ログ記録](#ログ記録)
- [実装例](#実装例)

---

## 基本原則

### 1. エラーの分類

エラーを適切に分類して処理:

- **ネットワークエラー**: 通信障害、タイムアウト
- **バリデーションエラー**: 入力検証失敗
- **認証エラー**: 未認証、トークン期限切れ
- **認可エラー**: 権限不足
- **サーバーエラー**: 内部サーバーエラー
- **クライアントエラー**: 不正なリクエスト

### 2. エラーの責務

- **検知**: エラーを適切に検知
- **変換**: エラーを適切な型に変換
- **伝達**: 必要な情報を含めて伝達
- **表示**: ユーザーフレンドリーなメッセージ

### 3. リトライ戦略

- ネットワークエラーやタイムアウトはリトライ可能
- サーバーエラー (5xx) は場合によりリトライ
- クライアントエラー (4xx) はリトライしない

---

## エラークラス設計

### エラー型定義

```tsx
// src/common/lib/error.ts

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
```

### AppError基底クラス

```tsx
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
```

### 具体的なエラークラス

#### NetworkError

```tsx
/**
 * ネットワークエラー
 */
export class NetworkError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, ErrorType.NETWORK, undefined, details);
    this.name = "NetworkError";
  }
}
```

#### ValidationError

```tsx
/**
 * バリデーションエラー
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, ErrorType.VALIDATION, 400, details);
    this.name = "ValidationError";
  }
}
```

#### AuthenticationError

```tsx
/**
 * 認証エラー
 */
export class AuthenticationError extends AppError {
  constructor(message: string = "認証が必要です") {
    super(message, ErrorType.AUTHENTICATION, 401);
    this.name = "AuthenticationError";
  }
}
```

#### AuthorizationError

```tsx
/**
 * 認可エラー
 */
export class AuthorizationError extends AppError {
  constructor(message: string = "この操作を実行する権限がありません") {
    super(message, ErrorType.AUTHORIZATION, 403);
    this.name = "AuthorizationError";
  }
}
```

#### ServerError

```tsx
/**
 * サーバーエラー
 */
export class ServerError extends AppError {
  constructor(message: string, statusCode: number = 500, details?: unknown) {
    super(message, ErrorType.SERVER, statusCode, details);
    this.name = "ServerError";
  }
}
```

#### ClientError

```tsx
/**
 * クライアントエラー
 */
export class ClientError extends AppError {
  constructor(message: string, statusCode: number = 400, details?: unknown) {
    super(message, ErrorType.CLIENT, statusCode, details);
    this.name = "ClientError";
  }
}
```

---

## エラーハンドリングパターン

### HTTPステータスコードからエラー生成

```tsx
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
```

### ユーザーフレンドリーなメッセージ生成

```tsx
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
```

---

## ユーザー向けメッセージ

### メッセージガイドライン

1. **具体的**: 何が起こったかを明確に
2. **actionable**: 次のアクションを示唆
3. **丁寧**: ユーザーを責めない
4. **日本語**: 日本語で表示

### 良い例

```tsx
// ネットワークエラー
"インターネット接続を確認してください";

// バリデーションエラー
"メールアドレスの形式が正しくありません";

// 認証エラー
"セッションが期限切れです。再度ログインしてください";

// サーバーエラー
"一時的なエラーが発生しました。しばらく待ってから再度お試しください";
```

### 悪い例

```tsx
// 技術的すぎる
"HTTP 500 Internal Server Error";

// 曖昧すぎる
"エラーが発生しました";

// 責めるような表現
"入力が間違っています";
```

---

## ログ記録

### コンソールログ

開発環境では詳細なログを出力:

```tsx
try {
  const data = await fetchData();
} catch (error) {
  if (error instanceof AppError) {
    console.error(`[${error.type}] ${error.message}`, {
      statusCode: error.statusCode,
      details: error.details,
    });
  } else {
    console.error("Unknown error:", error);
  }
  throw error;
}
```

### ログレベル

- **error**: エラー発生時
- **warn**: 警告（非推奨の使用等）
- **info**: 情報（重要な処理の開始・完了）
- **debug**: デバッグ情報

---

## 実装例

### Server Actionsでのエラーハンドリング

**実装方針: エラーの伝播**

プロジェクトでは、Server Actionsでは基本的にtry-catchを使用せず、エラーを呼び出し元に伝播させます。

```tsx
// src/model/todo/actions/createTodo/createTodo.ts
"use server";

import { revalidatePath } from "next/cache";
import { serverTypedPost } from "@/common/lib/server-fetch-client";
import { todoSchema } from "../../type";

/**
 * 新しいTodoを作成するServer Action
 * @param userId - ユーザーID
 * @param title - Todoのタイトル
 * @returns 作成されたTodo
 */
export async function createTodo(userId: string, title: string) {
  // try-catchなし - エラーは自然に伝播する
  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });
  revalidatePath("/todos");
  return todo;
}
```

**例外: 明示的なバリデーションが必要な場合**

特定のバリデーションが必要な場合のみ、カスタムエラーをスローします:

```tsx
"use server";

import { revalidatePath } from "next/cache";
import { serverTypedPost } from "@/common/lib/server-fetch-client";
import { todoSchema } from "../../type";
import { ValidationError } from "@/common/lib/error";

export async function createTodo(userId: string, title: string) {
  // 明示的なバリデーション
  if (!title.trim()) {
    throw new ValidationError("タイトルを入力してください");
  }

  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });
  revalidatePath("/todos");
  return todo;
}
```

**実装ファイル:**

- `src/model/todo/actions/createTodo/createTodo.ts`
- `src/model/todo/actions/toggleTodo/toggleTodo.ts`
- `src/model/todo/actions/deleteTodo/deleteTodo.ts`

### API Routesでのエラーハンドリング

```tsx
// src/app/api/todos/route.ts
import { NextRequest, NextResponse } from "next/server";
import * as todoQuery from "@/model/todo/query";
import { ValidationError, ServerError } from "@/common/lib/error";

export async function POST(request: NextRequest) {
  try {
    const { userId, title } = await request.json();

    // バリデーション
    if (!userId || !title) {
      throw new ValidationError("userId and title are required");
    }

    const todo = await todoQuery.createTodo({ userId, title });
    return NextResponse.json(todo, { status: 201 });
  } catch (error) {
    // エラーの種類に応じてレスポンスを返す
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode || 400 }
      );
    }

    // 予期しないエラー
    console.error("Failed to create todo:", error);
    return NextResponse.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
}
```

### Client Componentでのエラーハンドリング

```tsx
"use client";

import { useState } from "react";
import { createTodo } from "@/model/todo/actions";
import { ValidationError, NetworkError } from "@/common/lib/error";
import { getUserFriendlyMessage } from "@/common/lib/error";

export function TodoFormPresenter({ userId }: { userId: string }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await createTodo(userId, title);
      setTitle("");
    } catch (err) {
      // エラーメッセージを表示
      const message = getUserFriendlyMessage(err);
      setError(message);

      // エラーの種類に応じて追加処理
      if (err instanceof NetworkError) {
        console.error("Network issue, consider retry");
      } else if (err instanceof ValidationError) {
        console.error("Validation failed");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="mb-4 rounded bg-red-100 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new todo..."
      />
      <button type="submit">Add</button>
    </form>
  );
}
```

### カスタムフックでのエラーハンドリング

```tsx
// src/common/lib/auth/hooks/useSignIn.ts
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";
import { AUTH_ERROR_MESSAGES } from "../validation";

export function useSignIn() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      router.push("/");
      router.refresh();
    } catch (err) {
      // ユーザーフレンドリーなメッセージを設定
      setError(
        err instanceof Error ? err.message : AUTH_ERROR_MESSAGES.SIGN_IN_FAILED
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading, error };
}
```

---

## ベストプラクティス

### 1. エラーを隠さない

```tsx
// 良い例: エラーを適切に処理
try {
  await fetchData();
} catch (error) {
  console.error("Failed to fetch data:", error);
  throw error;
}

// 悪い例: エラーを黙って握りつぶす
try {
  await fetchData();
} catch (error) {
  // 何もしない
}
```

### 2. 適切なエラー型を使用

```tsx
// 良い例: 適切な型
if (!email) {
  throw new ValidationError("メールアドレスを入力してください");
}

// 悪い例: 一般的なError
if (!email) {
  throw new Error("メールアドレスを入力してください");
}
```

### 3. エラーコンテキストを保持

```tsx
// 良い例: 詳細情報を保持
catch (error) {
  console.error("Failed to create todo:", {
    userId,
    title,
    error,
  });
  throw error;
}

// 悪い例: コンテキスト情報がない
catch (error) {
  console.error(error);
  throw error;
}
```

### 4. ユーザーに適切なフィードバック

```tsx
// 良い例: 具体的なメッセージ
<div className="text-red-600">
  インターネット接続を確認してください
</div>

// 悪い例: 技術的なメッセージ
<div className="text-red-600">
  Error: ECONNREFUSED
</div>
```

### 5. リトライロジック

```tsx
async function fetchWithRetry(url: string, maxRetries = 3) {
  let lastError: Error | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fetch(url);
    } catch (error) {
      lastError = error as Error;

      // リトライ可能なエラーか確認
      if (error instanceof AppError && !error.isRetryable()) {
        throw error;
      }

      // 最後のリトライでなければ待機
      if (i < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
  }

  throw lastError;
}
```

---

## チェックリスト

エラーハンドリング実装のチェックリスト:

- [ ] 適切なエラークラスを使用
- [ ] HTTPステータスコードからエラー生成
- [ ] ユーザーフレンドリーなメッセージ
- [ ] エラーログを適切に記録
- [ ] リトライ戦略を実装（必要な場合）
- [ ] エラーを隠さない
- [ ] エラーコンテキストを保持
- [ ] UIでエラーを適切に表示

---

## まとめ

エラーハンドリング実装のポイント:

1. **エラークラス**: 適切な型でエラーを分類
2. **ユーザーメッセージ**: わかりやすく具体的に
3. **ログ記録**: デバッグのための詳細情報
4. **リトライ**: 適切なリトライ戦略
5. **透明性**: エラーを隠さず、適切に伝達

これらのパターンに従うことで、堅牢でユーザーフレンドリーなエラーハンドリングを実装できます。
