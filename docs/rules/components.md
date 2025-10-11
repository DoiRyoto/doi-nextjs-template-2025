# コンポーネント実装ルール

このドキュメントでは、コンポーネントの実装ガイドラインとベストプラクティスを説明します。

## 目次

- [基本原則](#基本原則)
- [Container/Presenter実装](#containerpresenter実装)
- [Props設計](#props設計)
- [Export規則](#export規則)
- [命名規則](#命名規則)
- [コンポーネント構成](#コンポーネント構成)
- [実装例](#実装例)

---

## 基本原則

### 1. 単一責任の原則

各コンポーネントは1つの明確な責務を持つ:

- **Container**: データ取得と認証
- **Presenter**: UI表示とインタラクション

### 2. 再利用性とコンポーネントの配置

コンポーネントは再利用性に応じて適切な場所に配置する:

- **汎用的なUIコンポーネント**: `src/common/components/ui/`に配置
  - プロジェクト全体で使用できる再利用可能なコンポーネント
  - 例: Button、Input、Text、Label等

- **ドメイン固有のコンポーネント**: `src/model/{domain}/components/`に配置
  - 特定のドメイン（機能）に関連するコンポーネント
  - Container/Presenterパターンで実装
  - 例: TodoForm、TodoList、TodoItem等

- **ページ固有のコンポーネント**: `src/app/{route}/_components/`に配置
  - 特定のページでのみ使用するコンポーネント
  - Next.jsの規約により`_`プレフィックスでルーティング対象外となる
  - 例: SignInForm、SignUpForm等

**ページ固有コンポーネントの例:**

```
src/app/(auth)/signin/
├── page.tsx                    # サインインページ
└── _components/
    ├── SignInForm.tsx          # サインインフォーム（このページ専用）
    ├── SignInForm.test.tsx
    ├── SignInForm.stories.tsx
    └── index.ts
```

**使用方法:**

```tsx
// src/app/(auth)/signin/page.tsx
import { SignInForm } from "./_components";

export default function SignInPage() {
  return (
    <div>
      <SignInForm />
    </div>
  );
}
```

### 3. 型安全性

- すべてのPropsにインターフェースを定義
- JSDocコメントで説明を追加

---

## Container/Presenter実装

### Containerの実装ルール

**必須事項:**

1. Server Componentとして実装（`"use client"`不要）
2. 非同期処理を行う
3. データフェッチを担当
4. 認証チェックを実行
5. Presenterにpropsを渡す

**実装テンプレート:**

```tsx
// src/model/{domain}/components/{component-name}/container/{ComponentName}Container.tsx
import { redirect } from "next/navigation";
import { {ComponentName}Presenter } from "../presenter";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { fetchData } from "../../../actions";

/**
 * {ComponentName}のコンテナ層（Server Component）
 * データフェッチを行い、UIはPresenterに委譲
 */
export async function {ComponentName}Container() {
  // 認証チェック
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  // データフェッチ
  const data = await fetchData(user.id);

  // Presenterに渡す
  return <{ComponentName}Presenter data={data} userId={user.id} />;
}
```

**実装例:**

```tsx
// src/model/todo/components/todo-list/container/TodoListContainer.tsx
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { fetchTodos } from "../../../actions";
import { TodoListPresenter } from "../presenter";
import { redirect } from "next/navigation";

/**
 * TodoListのコンテナ層（Server Component）
 * データフェッチを行い、UIはPresenterに委譲
 */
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

### Presenterの実装ルール

**必須事項:**

1. UIレンダリングに専念
2. データフェッチを行わない
3. Propsから必要なデータを受け取る
4. インタラクティブな場合は`"use client"`を使用
5. Props型にJSDocコメントを追加

**実装テンプレート（Client Component）:**

```tsx
// src/model/{domain}/components/{component-name}/presenter/{ComponentName}Presenter.tsx
"use client";

import { useState } from "react";
import { someAction } from "@/model/{domain}/actions";

/**
 * {ComponentName}PresenterコンポーネントのProps
 */
interface {ComponentName}PresenterProps {
  /** データの説明 */
  data: DataType;
  /** ユーザーID */
  userId: string;
}

/**
 * {ComponentName}のプレゼンテーション層（Client Component）
 * インタラクティブなUIとイベントハンドラを担当
 */
export function {ComponentName}Presenter({ data, userId }: {ComponentName}PresenterProps) {
  const [state, setState] = useState("");

  const handleAction = async () => {
    await someAction(userId, state);
  };

  return (
    <div>
      {/* UI実装 */}
    </div>
  );
}
```

**実装テンプレート（Server Component）:**

インタラクティブな要素がない場合は、Presenterも Server Componentのまま実装可能:

```tsx
// src/model/{domain}/components/{component-name}/presenter/{ComponentName}Presenter.tsx
import { Text } from "@/common/components/ui/Text";

/**
 * {ComponentName}PresenterコンポーネントのProps
 */
interface {ComponentName}PresenterProps {
  /** 表示するデータ */
  items: ItemType[];
}

/**
 * {ComponentName}のプレゼンテーション層（Server Component）
 * UIレンダリングを担当（インタラクティブな要素なし）
 */
export function {ComponentName}Presenter({ items }: {ComponentName}PresenterProps) {
  if (items.length === 0) {
    return (
      <Text align="center" color="muted" className="py-8">
        No items yet.
      </Text>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.id}>{item.title}</div>
      ))}
    </div>
  );
}
```

---

## Props設計

### Props型定義

**必須:**
- インターフェース名: `{ComponentName}Props`
- JSDocコメントで各プロパティを説明
- 必須・オプションを明確に

```tsx
/**
 * TodoItemPresenterコンポーネントのProps
 */
interface TodoItemPresenterProps {
  /** 表示するTodo */
  todo: Todo;
}
```

### Propsの渡し方

**推奨:**
- 必要最小限のデータのみを渡す
- オブジェクト全体ではなく、必要なプロパティのみを渡す

**良い例:**

```tsx
<TodoFormPresenter userId={user.id} />
```

**悪い例:**

```tsx
<TodoFormPresenter user={user} />  // user全体を渡すと不要なデータまで渡される
```

---

## Export規則

### index.tsによる統一Export

**重要:** Client ComponentとServer Componentを同じモジュールからexportしない。

container/とpresenter/それぞれに`index.ts`を配置:

```
src/model/todo/components/todo-form/
├── container/
│   ├── TodoFormContainer.tsx
│   └── index.ts              # export { TodoFormContainer } from "./TodoFormContainer";
└── presenter/
    ├── TodoFormPresenter.tsx
    ├── TodoFormPresenter.test.tsx
    ├── TodoFormPresenter.stories.tsx
    └── index.ts              # export { TodoFormPresenter } from "./TodoFormPresenter";
```

**ディレクトリ別のindex.ts:**

1. **container/index.ts**
```tsx
export { TodoFormContainer } from "./TodoFormContainer";
```

2. **presenter/index.ts**
```tsx
export { TodoFormPresenter } from "./TodoFormPresenter";
```

**注意:**
- コンポーネントルート（`todo-form/index.ts`）やドメインルート（`model/todo/index.ts`）に、ContainerとPresenterを一緒にexportする`index.ts`は作らない
- Client Component（Presenter）とServer Component（Container）を同じモジュールからexportすると、Next.jsのコンポーネント境界に問題が発生する

### Import方法

```tsx
// containerから直接import（推奨）
import { TodoFormContainer } from "@/model/todo/components/todo-form/container";
import { TodoListContainer } from "@/model/todo/components/todo-list/container";

// presenterから直接import（Storybookやテストで使用）
import { TodoFormPresenter } from "@/model/todo/components/todo-form/presenter";
```

---

## 命名規則

### コンポーネント名

- **PascalCase**を使用
- 機能を明確に表す名前
- Container/Presenterのサフィックスを付与

**例:**
- `TodoFormContainer`
- `TodoFormPresenter`
- `TodoItemContainer`
- `TodoItemPresenter`

### ファイル名

- コンポーネント名と一致させる
- `.tsx`拡張子を使用

**例:**
- `TodoFormContainer.tsx`
- `TodoFormPresenter.tsx`

### ディレクトリ名

- **kebab-case**を使用
- 機能を明確に表す名前

**例:**
- `todo-form/`
- `todo-item/`
- `todo-list/`

---

## コンポーネント構成

### 標準的なディレクトリ構造

```
src/model/{domain}/components/{component-name}/
├── container/
│   ├── {ComponentName}Container.tsx    # Container実装
│   └── index.ts                        # Export
└── presenter/
    ├── {ComponentName}Presenter.tsx         # Presenter実装
    ├── {ComponentName}Presenter.test.tsx    # テスト
    ├── {ComponentName}Presenter.stories.tsx # Storybook
    └── index.ts                             # Export
```

### 各ファイルの役割

| ファイル | 役割 | 必須 |
|---------|------|------|
| `Container.tsx` | データ取得・認証 | ✓ |
| `Presenter.tsx` | UI表示 | ✓ |
| `Presenter.test.tsx` | ユニットテスト | ✓ |
| `Presenter.stories.tsx` | Storybook | ✓ |
| `index.ts` | Export統一 | ✓ |

---

## 実装例

### 完全な実装例: TodoForm

#### 1. Container実装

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

#### 2. Presenter実装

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
    <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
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

#### 3. Export設定

```tsx
// src/model/todo/components/todo-form/container/index.ts
export { TodoFormContainer } from "./TodoFormContainer";

// src/model/todo/components/todo-form/presenter/index.ts
export { TodoFormPresenter } from "./TodoFormPresenter";
```

**注意:** コンポーネントルート（`todo-form/index.ts`）やドメインルート（`model/todo/index.ts`）は作成しない。

#### 4. ページでの使用

```tsx
// src/app/(main)/todos/page.tsx
import { TodoFormContainer } from "@/model/todo/components/todo-form/container";
import { TodoListContainer } from "@/model/todo/components/todo-list/container";
import { Text } from "@/common/components/ui/Text";

export default async function TodosPage() {
  return (
    <div className="max-w-2xl mx-auto p-8">
      <Text as="h1" size="2xl" weight="bold" className="mb-8">My Todos</Text>
      <TodoFormContainer />
      <TodoListContainer />
    </div>
  );
}
```

---

## チェックリスト

新しいコンポーネントを作成する際のチェックリスト:

- [ ] Container/Presenterに分離されているか
- [ ] Containerは認証チェックを行っているか
- [ ] Presenterは必要な場合のみClient Componentか
- [ ] Props型にJSDocコメントがあるか
- [ ] 各ディレクトリにindex.tsがあるか
- [ ] テストファイルが作成されているか
- [ ] Storybookファイルが作成されているか（推奨）
- [ ] 命名規則に従っているか

---

## まとめ

このルールに従うことで:

1. **一貫性**: すべてのコンポーネントが統一されたパターンで実装される
2. **保守性**: 責務が明確で、修正が容易
3. **テスタビリティ**: Presenterを独立してテスト可能
4. **スケーラビリティ**: 新しいコンポーネントの追加が容易
5. **パフォーマンス**: Server Component優先でバンドルサイズを最小化
