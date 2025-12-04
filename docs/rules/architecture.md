# アーキテクチャルール

このドキュメントでは、プロジェクトのアーキテクチャパターンと設計原則について説明します。

## 目次

- [基本原則](#基本原則)
- [Container/Presenterパターン](#containerpresenterパターン)
- [Server/Client Component](#serverclient-component)
- [ドメイン駆動設計](#ドメイン駆動設計)
- [ディレクトリ構造](#ディレクトリ構造)

---

## 基本原則

### 1. 関心の分離（Separation of Concerns）

- **データ取得**と**UI表示**を明確に分離する
- **ビジネスロジック**と**プレゼンテーションロジック**を分離する
- 各レイヤーの責務を明確にする

### 2. Server Component優先

- デフォルトはServer Componentを使用
- クライアント側のJavaScriptバンドルを最小化
- 必要な場合のみClient Componentを使用

### 3. 型安全性

- TypeScriptの型システムを最大限活用
- Zodを使用したランタイムバリデーション
- Drizzle ORMの型推論を活用

---

## Container/Presenterパターン

このプロジェクトでは、コンポーネントを**Container**と**Presenter**に分離します。

### Container

**責務:**

- データフェッチング
- 認証チェック
- エラーハンドリング
- Presenterへのprops渡し

**特徴:**

- Server Componentとして実装
- UIロジックを持たない
- 非同期処理を行う

**例:**

```tsx
// src/model/todo/components/todo-form/container/TodoFormContainer.tsx
import { redirect } from "next/navigation";
import { TodoFormPresenter } from "../presenter";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

/**
 * TodoFormのコンテナ層（Server Component）
 * データの準備を行い、UIはPresenterに委譲
 */
export async function TodoFormContainer() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  const userId = user.id;
  return <TodoFormPresenter userId={userId} />;
}
```

### Presenter

**責務:**

- UIレンダリング
- ユーザーインタラクション
- ローカルステート管理
- イベントハンドリング

**特徴:**

- **インタラクティブな場合のみ**`"use client"`を使用
- **静的なUI表示のみの場合**はServer Componentのまま実装可能
- データフェッチを行わない
- propsから必要なデータを受け取る

**重要:** Presenterが常にClient Componentである必要はありません。`useState`や`onClick`などのインタラクティブな機能が必要な場合のみClient Componentにします。

**例（Client Component - インタラクティブな場合）:**

```tsx
// src/model/todo/components/todo-form/presenter/TodoFormPresenter.tsx
"use client";

import { createTodo } from "@/model/todo/actions";
import { useState } from "react";
import { Button } from "@/common/components/ui/Button";
import { Input } from "@/common/components/ui/Input";

/**
 * TodoFormPresenterコンポーネントのProps
 */
interface TodoFormPresenterProps {
  /** ユーザーID */
  userId: string;
}

/**
 * TodoFormのプレゼンテーション層（Client Component）
 * インタラクティブなUIとイベントハンドラを担当
 */
export function TodoFormPresenter({ userId }: TodoFormPresenterProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createTodo(userId, title);
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
      <Input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new todo..."
        className="flex-1"
      />
      <Button type="submit" variant="primary">
        Add
      </Button>
    </form>
  );
}
```

**例（Server Component - 静的なUI表示のみの場合）:**

```tsx
// src/model/todo/components/todo-list/presenter/TodoListPresenter.tsx
// "use client" なし = Server Component

import { TodoItemContainer } from "../../todo-item";
import { Text } from "@/common/components/ui/Text";
import type { Todo } from "../../../type";

/**
 * TodoListPresenterコンポーネントのProps
 */
interface TodoListPresenterProps {
  /** 表示するTodoのリスト */
  todos: Todo[];
}

/**
 * TodoListのプレゼンテーション層（Server Component）
 * データを受け取り、UIレンダリングのみを行う
 * インタラクティブな要素がないため、Server Componentとして実装
 */
export function TodoListPresenter({ todos }: TodoListPresenterProps) {
  if (todos.length === 0) {
    return (
      <Text align="center" color="muted" className="py-8">
        No todos yet. Add one above!
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {todos.map((todo) => (
        <TodoItemContainer key={todo.id} todo={todo} />
      ))}
    </div>
  );
}
```

**実装ファイル:**

- `src/model/todo/components/todo-form/container/TodoFormContainer.tsx` - Client Presenter例
- `src/model/todo/components/todo-list/presenter/TodoListPresenter.tsx` - Server Presenter例

---

## Server/Client Component

### Server Component（デフォルト）

**使用ケース:**

- データフェッチが必要な場合
- 静的なUI表示
- 認証チェック
- データベースアクセス

**メリット:**

- バンドルサイズの削減
- 初期表示の高速化
- セキュリティの向上（APIキーなどをサーバー側で管理）

**例:**

```tsx
// Server Component（デフォルト）
export async function TodoListContainer() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  const userId = user.id;
  const todos = await fetchTodos(userId);
  return <TodoListPresenter todos={todos} />;
}
```

### Client Component

**使用ケース:**

- インタラクティブなUI（onClick、onChange等）
- Reactフック（useState、useEffect等）の使用
- ブラウザAPIの使用

**宣言方法:**

```tsx
"use client";
```

**注意点:**

- ファイルの先頭に`"use client"`を記述
- Client Componentはツリー全体をクライアント側にする
- 必要最小限の範囲でのみ使用

**例:**

```tsx
"use client";

import { useState } from "react";

export function TodoFormPresenter({ userId }: TodoFormPresenterProps) {
  const [title, setTitle] = useState("");
  // ...
}
```

---

## ドメイン駆動設計

プロジェクトは**ドメイン**ごとに整理されます。

### ドメインの例

- `todo` - Todoアイテム管理
- `user` - ユーザー管理
- `auth` - 認証・認可

### ドメインの構成

各ドメインは以下の構造を持ちます:

```
src/model/{domain}/
├── actions/         # Server Actions
├── components/      # UIコンポーネント
├── query/          # データベースクエリ
├── mock/           # モックデータ・関数
├── hooks/          # カスタムフック
├── lib/            # ドメイン固有のユーティリティ
├── type.ts         # 型定義
```

---

## ディレクトリ構造

### 全体構造

```
project-root/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── (auth)/      # 認証関連ページ（グループルート）
│   │   ├── (main)/      # メインアプリページ（グループルート）
│   │   ├── api/         # API Routes
│   │   ├── layout.tsx   # ルートレイアウト
│   │   └── page.tsx     # トップページ
│   │
│   ├── model/           # ドメインモデル
│   │   └── {domain}/    # 各ドメイン（例: todo, user, product等）
│   │
│   ├── common/          # 共通コード
│   │   ├── components/
│   │   │   ├── ui/          # 再利用可能なUIコンポーネント
│   │   │   ├── layout/      # レイアウトコンポーネント
│   │   │   └── functional/  # 機能的コンポーネント
│   │   ├── lib/             # 共通ライブラリ
│   │   │   ├── db/          # データベース関連
│   │   │   ├── auth/        # 認証関連
│   │   │   ├── supabase/    # Supabase関連（必要に応じて他のサービスに置き換え可能）
│   │   │   ├── error.ts     # エラー定義
│   │   │   └── server-fetch-client.ts  # フェッチクライアント
│   │   ├── hooks/           # 共通カスタムフック
│   │   ├── tasks/           # バックグラウンドタスク・非同期処理
│   │   └── templates/       # 再利用可能なテンプレート（メール、ドキュメント等）
│   │
│   └── middleware.ts    # Next.js Middleware
│
├── docs/                # ドキュメント
│   ├── rules/           # 実装ルール
│   ├── tasks/           # タスク定義（開発フロー）
│   └── templates/       # ドキュメントテンプレート
│
├── e2e/                 # E2Eテスト（Playwright等）
├── drizzle/             # データベースマイグレーション
├── .storybook/          # Storybook設定
└── ...                  # 設定ファイル
```

### グループルート

Next.js App Routerの**グループルート**（`(name)`）を使用してルートを整理:

- `(auth)/` - 認証関連ページ（signin、signup等）
  - レイアウトを共有しない
- `(main)/` - メインアプリページ（todos等）
  - Headerを含むレイアウトを共有

### コンポーネントディレクトリ

各コンポーネントは専用ディレクトリを持ち、以下の構造を持ちます:

```
src/model/todo/components/todo-form/
├── container/
│   ├── TodoFormContainer.tsx
│   └── index.ts
└── presenter/
    ├── TodoFormPresenter.tsx
    ├── TodoFormPresenter.test.tsx
    ├── TodoFormPresenter.stories.tsx
    └── index.ts
```

### ファイル命名規則

- **コンポーネント**: PascalCase（例: `TodoFormPresenter.tsx`）
- **ユーティリティ**: camelCase（例: `getCurrentUser.ts`）
- **型定義**: `type.ts`
- **テスト**: `*.test.tsx`
- **Storybook**: `*.stories.tsx`
- **エントリポイント**: `index.ts`

---

## Next.js App Routerの活用

### ページとレイアウト

- `layout.tsx` - レイアウトコンポーネント
- `page.tsx` - ページコンポーネント
- `loading.tsx` - ローディングUI
- `error.tsx` - エラーUI

### API Routes

```
src/app/api/
└── users/
    └── route.ts    # GET, POST等のハンドラ
```

### Middleware

認証チェックやリダイレクト処理を`src/middleware.ts`で実装:

```tsx
// src/middleware.ts
import { type NextRequest } from "next/server";
import { updateSession } from "@/common/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}
```

---

## まとめ

このアーキテクチャは以下の利点を提供します:

1. **保守性**: 関心の分離により、コードの理解と修正が容易
2. **テスタビリティ**: 各層を独立してテスト可能
3. **スケーラビリティ**: ドメインごとの整理で、機能追加が容易
4. **パフォーマンス**: Server Component優先でバンドルサイズを最小化
5. **型安全性**: TypeScript + Zodで実行時の型チェックも実現
