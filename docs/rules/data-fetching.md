# データフェッチング実装ルール

このドキュメントでは、データフェッチング（Server Actions、API Routes、データベースクエリ）の実装ガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [Server Actions](#server-actions)
- [データベースクエリ（Drizzle ORM）](#データベースクエリdrizzle-orm)
- [型安全なフェッチ](#型安全なフェッチ)
- [キャッシュ戦略](#キャッシュ戦略)
- [API Routes](#api-routes)
- [エラーハンドリング](#エラーハンドリング)

---

## 基本原則

### 1. レイヤー分離

データアクセスを以下のレイヤーに分離:

```
Client Component (UI)
        ↓
Server Action (ビジネスロジック)
        ↓
Query (データベースアクセス)
        ↓
Database
```

### 2. Server Actions優先

- Client ComponentからのデータミューテーションはServer Actionsを使用
- APIルートは外部からのアクセスやWebhook用に予約

### 3. 型安全性

- Drizzle ORMの型推論を活用
- Zodでランタイムバリデーション
- レスポンスの型検証

---

## Server Actions

### Server Actionsとは

Next.js 14+のServer Actionsは、サーバー側で実行される非同期関数です。

### ディレクトリ構造

```
src/model/{domain}/actions/
├── createTodo/
│   ├── createTodo.ts       # 実装
│   └── index.ts            # Export
├── fetchTodos/
│   ├── fetchTodos.ts
│   └── index.ts
├── updateTodo/
│   ├── updateTodo.ts
│   └── index.ts
└── index.ts                # 統一Export
```

### 実装テンプレート

```tsx
// src/model/{domain}/actions/{actionName}/{actionName}.ts
"use server";

import { revalidatePath } from "next/cache";
import { serverTypedPost } from "@/common/lib/server-fetch-client";
import { todoSchema } from "../../type";

/**
 * Todoを作成するServer Action
 * @param userId - ユーザーID
 * @param title - Todoのタイトル
 * @returns 作成されたTodo
 */
export async function createTodo(userId: string, title: string) {
  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });
  revalidatePath("/todos");
  return todo;
}
```

### 実装例: createTodo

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
  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });
  revalidatePath("/todos");
  return todo;
}
```

```tsx
// src/model/todo/actions/createTodo/index.ts
export { createTodo } from "./createTodo";
```

### 実装例: toggleTodo

```tsx
// src/model/todo/actions/toggleTodo/toggleTodo.ts
"use server";

import { revalidatePath } from "next/cache";
import { serverTypedPatch } from "@/common/lib/server-fetch-client";
import { todoSchema } from "../../type";

/**
 * Todoの完了状態を切り替えるServer Action
 * @param id - TodoのID
 * @param completed - 新しい完了状態
 * @returns 更新されたTodo
 */
export async function toggleTodo(id: string, completed: boolean) {
  const todo = await serverTypedPatch(`/api/todos/${id}`, todoSchema, {
    completed,
  });
  revalidatePath("/todos");
  return todo;
}
```

### Export設定

```tsx
// src/model/todo/actions/index.ts
export { fetchTodos } from "./fetchTodos";
export { fetchTodoById } from "./fetchTodoById";
export { createTodo } from "./createTodo";
export { toggleTodo } from "./toggleTodo";
export { updateTodoTitle } from "./updateTodoTitle";
export { deleteTodo } from "./deleteTodo";
```

### Client Componentからの使用

```tsx
"use client";

import { createTodo } from "@/model/todo/actions";
import { useState } from "react";

export function TodoFormPresenter({ userId }: { userId: string }) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createTodo(userId, title);
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <button type="submit">Add</button>
    </form>
  );
}
```

### Server Actionsのルール

1. **"use server"ディレクティブ**: ファイル先頭に記述
2. **revalidatePath**: キャッシュを無効化
3. **エラーハンドリング**: 基本的にエラーは呼び出し元に伝播させる（try-catchは不要）
4. **JSDocコメント**: パラメータと戻り値を文書化

**エラーハンドリングに関する注意:**

- Server Actions内では基本的に**try-catchを使用しません**
- エラーは`serverTypedFetch`や`query`関数から自然に伝播します
- エラーハンドリングはClient Component（呼び出し側）で行います
- この方針により、コードがシンプルで保守しやすくなります

---

## データベースクエリ（Drizzle ORM）

### ディレクトリ構造

```
src/model/{domain}/query/
├── getTodos.ts
├── getTodoById.ts
├── createTodo.ts
├── updateTodo.ts
├── deleteTodo.ts
└── index.ts
```

### Drizzle ORM基本

#### スキーマ定義

```tsx
// src/common/lib/db/schema.ts
import {
  pgTable,
  varchar,
  timestamp,
  boolean,
  text,
  uuid,
} from "drizzle-orm/pg-core";

export const todosTable = pgTable("todos", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  title: text().notNull(),
  completed: boolean().default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

#### 型推論

```tsx
// src/model/todo/type.ts
import { todosTable } from "@/common/lib/db/schema";

/**
 * Todoアイテムの型定義
 */
export type Todo = typeof todosTable.$inferSelect;

/**
 * 新規Todoアイテムの型定義（IDや自動生成フィールドを除く）
 */
export type NewTodo = typeof todosTable.$inferInsert;
```

### クエリ実装例

#### SELECT（全件取得）

```tsx
// src/model/todo/query/getTodos.ts
import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import type { Todo } from "../type";

/**
 * 指定されたユーザーの全Todoを取得する
 * @param userId - ユーザーID
 * @returns Todoの配列（作成日時の降順）
 */
export async function getTodos(userId: string): Promise<Todo[]> {
  return db
    .select()
    .from(todosTable)
    .where(eq(todosTable.userId, userId))
    .orderBy(desc(todosTable.createdAt));
}
```

#### SELECT（1件取得）

```tsx
// src/model/todo/query/getTodoById.ts
import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Todo } from "../type";

/**
 * 指定されたIDのTodoを取得する
 * @param id - TodoのID
 * @returns Todo、存在しない場合はundefined
 */
export async function getTodoById(id: string): Promise<Todo | undefined> {
  const [todo] = await db
    .select()
    .from(todosTable)
    .where(eq(todosTable.id, id))
    .limit(1);

  return todo;
}
```

#### INSERT

```tsx
// src/model/todo/query/createTodo.ts
import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";
import type { NewTodo, Todo } from "../type";

/**
 * 新しいTodoを作成する
 * @param todo - 作成するTodoのデータ
 * @returns 作成されたTodo
 */
export async function createTodo(todo: NewTodo): Promise<Todo> {
  const [newTodo] = await db.insert(todosTable).values(todo).returning();

  return newTodo;
}
```

#### UPDATE

```tsx
// src/model/todo/query/updateTodo.ts
import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Todo } from "../type";

/**
 * Todoを更新する
 * @param id - TodoのID
 * @param data - 更新するデータ
 * @returns 更新されたTodo
 */
export async function updateTodo(
  id: string,
  data: Partial<Omit<Todo, "id" | "userId" | "createdAt">>
): Promise<Todo> {
  const [updatedTodo] = await db
    .update(todosTable)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(todosTable.id, id))
    .returning();

  return updatedTodo;
}
```

#### DELETE

```tsx
// src/model/todo/query/deleteTodo.ts
import { db } from "@/common/lib/db";
import { todosTable } from "@/common/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Todoを削除する
 * @param id - TodoのID
 */
export async function deleteTodo(id: string): Promise<void> {
  await db.delete(todosTable).where(eq(todosTable.id, id));
}
```

### Export設定

```tsx
// src/model/todo/query/index.ts
export { getTodos } from "./getTodos";
export { getTodoById } from "./getTodoById";
export { createTodo } from "./createTodo";
export { updateTodo } from "./updateTodo";
export { deleteTodo } from "./deleteTodo";
```

---

## 型安全なフェッチ

### serverTypedFetchの使用

プロジェクトでは型安全なフェッチクライアントを提供しています。

#### 実装

```tsx
// src/common/lib/server-fetch-client.ts
import { cookies } from "next/headers";
import { z } from "zod";
import { createErrorFromStatus, NetworkError, ValidationError } from "./error";

/**
 * サーバーサイド用の型安全なfetchクライアント
 */
export async function serverTypedFetch<T>(
  url: string,
  schema: z.ZodSchema<T>,
  options?: RequestInit
): Promise<T> {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();

    // 相対URLを絶対URLに変換
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const fullUrl = url.startsWith("http") ? url : `${baseUrl}${url}`;

    const response = await fetch(fullUrl, {
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw createErrorFromStatus(
        response.status,
        `HTTP error! status: ${response.status}`
      );
    }

    const text = await response.text();
    const jsonData = JSON.parse(text);

    // Zodでバリデーション
    const result = schema.safeParse(jsonData);

    if (!result.success) {
      throw new ValidationError(
        `API Response validation failed: ${result.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", ")}`,
        { response: jsonData, errors: result.error.issues }
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    throw new NetworkError(
      `Network error: ${error instanceof Error ? error.message : "Unknown error"}`,
      error
    );
  }
}
```

#### ヘルパー関数

```tsx
// GET
export async function serverTypedGet<T>(
  url: string,
  schema: z.ZodSchema<T>
): Promise<T> {
  return serverTypedFetch(url, schema, { method: "GET" });
}

// POST
export async function serverTypedPost<T>(
  url: string,
  schema: z.ZodSchema<T>,
  data?: unknown
): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: "POST",
    body: data ? JSON.stringify(data) : undefined,
  });
}

// PATCH
export async function serverTypedPatch<T>(
  url: string,
  schema: z.ZodSchema<T>,
  data?: unknown
): Promise<T> {
  return serverTypedFetch(url, schema, {
    method: "PATCH",
    body: data ? JSON.stringify(data) : undefined,
  });
}

// DELETE
export async function serverTypedDelete<T>(
  url: string,
  schema: z.ZodSchema<T>
): Promise<T> {
  return serverTypedFetch(url, schema, { method: "DELETE" });
}
```

#### 使用例

```tsx
import { serverTypedPost } from "@/common/lib/server-fetch-client";
import { todoSchema } from "../../type";

export async function createTodo(userId: string, title: string) {
  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });
  return todo;
}
```

---

## キャッシュ戦略

### revalidatePathの使用

Server Actionsでデータを変更した後、Next.jsのキャッシュを無効化:

```tsx
import { revalidatePath } from "next/cache";

export async function createTodo(userId: string, title: string) {
  // データ作成
  const todo = await serverTypedPost("/api/todos", todoSchema, {
    userId,
    title,
  });

  // キャッシュ無効化
  revalidatePath("/todos");

  return todo;
}
```

### revalidateTagの使用

特定のタグでキャッシュを管理:

```tsx
import { revalidateTag } from "next/cache";

export async function updateTodo(id: string, data: Partial<Todo>) {
  const todo = await serverTypedPatch(`/api/todos/${id}`, todoSchema, data);

  // 特定タグのキャッシュを無効化
  revalidateTag("todos");

  return todo;
}
```

### fetchのキャッシュ設定

```tsx
// キャッシュなし
const data = await fetch(url, { cache: "no-store" });

// 10秒間キャッシュ
const data = await fetch(url, { next: { revalidate: 10 } });
```

---

## API Routes

### ディレクトリ構造

```
src/app/api/
├── todos/
│   ├── route.ts           # GET /api/todos, POST /api/todos
│   └── [id]/
│       └── route.ts       # GET /api/todos/:id, PATCH /api/todos/:id, DELETE /api/todos/:id
└── users/
    └── route.ts
```

### 実装テンプレート

```tsx
// src/app/api/{resource}/route.ts
import { NextRequest, NextResponse } from "next/server";
import * as query from "@/model/{domain}/query";

export async function GET(request: NextRequest) {
  try {
    const data = await query.getData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // バリデーション
    if (!body.field) {
      return NextResponse.json({ error: "field is required" }, { status: 400 });
    }

    const data = await query.createData(body);
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create data" },
      { status: 500 }
    );
  }
}
```

### 実装例

```tsx
// src/app/api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import * as userQuery from "@/model/user/query";

export async function GET(request: NextRequest) {
  try {
    const users = await userQuery.getUsers();
    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, email } = await request.json();

    if (!name || !email) {
      return NextResponse.json(
        { error: "name and email are required" },
        { status: 400 }
      );
    }

    const user = await userQuery.createUser({ name, email });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
```

---

## エラーハンドリング

### Server Actions: エラーの伝播（推奨）

**実装方針:**
Server Actionsでは基本的にtry-catchを使用せず、エラーを呼び出し元に伝播させます。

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

### Client Component: エラーのハンドリング

エラーハンドリングはClient Component（呼び出し側）で行います:

```tsx
"use client";

import { createTodo } from "@/model/todo/actions";
import { useState } from "react";
import { Button } from "@/common/components/ui/Button";
import { Text } from "@/common/components/ui/Text";

export function TodoFormPresenter({ userId }: { userId: string }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setError(null);
    setIsLoading(true);

    try {
      await createTodo(userId, title);
      setTitle("");
    } catch (err) {
      // エラーハンドリングはここで行う
      setError(err instanceof Error ? err.message : "Failed to create todo");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <Text color="danger">{error}</Text>}
      {/* フォーム要素 */}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add Todo"}
      </Button>
    </form>
  );
}
```

### カスタムフックでのエラーハンドリング（実装例）

```tsx
// src/common/lib/auth/hooks/useSignIn.ts
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/common/lib/supabase/client";

export function useSignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        throw signInError;
      }

      router.push("/todos");
      router.refresh();
    } catch (err) {
      // カスタムフック内でエラー状態を管理
      console.error("Sign in error:", err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading, error };
}
```

### serverTypedFetchでの自動エラー処理

`serverTypedFetch`は自動的にカスタムエラーをスローします:

```tsx
// src/common/lib/server-fetch-client.ts（抜粋）
if (!response.ok) {
  // HTTPステータスに応じたカスタムエラーを自動生成
  throw createErrorFromStatus(
    response.status,
    `HTTP error! status: ${response.status}`
  );
}

// Zodバリデーションエラー
if (!result.success) {
  throw new ValidationError(
    `API Response validation failed: ${result.error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ")}`,
    { response: jsonData, errors: result.error.issues }
  );
}
```

---

## まとめ

データフェッチング実装のポイント:

1. **Server Actions**: クライアントからのミューテーションに使用
2. **Drizzle ORM**: 型安全なデータベースアクセス
3. **型安全なフェッチ**: Zodでレスポンス検証
4. **キャッシュ戦略**: revalidatePathでキャッシュ管理
5. **エラーハンドリング**: カスタムエラーで適切に処理

これらのパターンに従うことで、堅牢で保守しやすいデータ層を構築できます。
