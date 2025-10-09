# GitHub Issue実装タスク

## 概要

GitHub IssueのURLまたは番号を受け取り、Issue内容に基づいて機能を実装するタスク

---

## 実行手順

### 1. Issue情報の取得

```bash
# Issue番号の場合
gh issue view [issue-number]

# Issue URLの場合
gh issue view [issue-url]
```

**確認事項:**
- Issueタイトル、概要、受け入れ基準を確認
- 要件の理解（As-is/To-beの把握）
- 影響範囲の特定
- 実装方針の確認

---

### 2. コードベース調査

既存の実装パターンと構造を理解します。

**調査項目:**
- 関連ドメインの確認 (`src/model/{domain}/`)
- 既存コンポーネントの調査
- データベーススキーマの確認
- Server Actionsの実装状況
- 認証フローの確認

---

### 3. 実装計画の作成

**タスク分解:**
- TodoWriteツールで実装タスクを構造化
- Issue の受け入れ基準を元にタスク分解
- 実装順序の決定（依存関係を考慮）

**実装範囲の決定:**
- 新規ドメインが必要か
- 既存コンポーネントの修正か
- データベーススキーマ変更の有無

---

### 4. 実装実行

#### 4.1 基本原則

以下のルールドキュメントに従って実装:

- **アーキテクチャ:** `docs/rules/architecture.md`
  - Container/Presenterパターンの徹底
  - Server Component優先
  - ドメイン駆動設計

- **コンポーネント:** `docs/rules/components.md`
  - コンポーネント設計原則に従う

- **データ取得:** `docs/rules/data-fetching.md`
  - Server Actionsの使用
  - 認証とバリデーション

- **スタイリング:** `docs/rules/styling.md`
  - Tailwind CSS使用
  - セマンティックカラーの使用

- **フォーム:** `docs/rules/forms-validation.md`
  - Zodバリデーション
  - エラーハンドリング

- **認証:** `docs/rules/authentication.md`
  - 認証フローの実装

- **エラー:** `docs/rules/error-handling.md`
  - 統一されたエラーハンドリング

- **テスト:** `docs/rules/testing.md`, `testing-unit.md`, `testing-e2e.md`
  - ユニットテストとE2Eテストの作成

#### 4.2 ディレクトリ構造

新規機能の実装時は以下の構造に従う:

```
src/model/{domain}/
├── actions/              # Server Actions
│   └── {action-name}.ts
├── components/           # UIコンポーネント
│   └── {component-name}/
│       ├── container/
│       │   ├── {Component}Container.tsx
│       │   └── index.ts
│       └── presenter/
│           ├── {Component}Presenter.tsx
│           ├── {Component}Presenter.test.tsx
│           ├── {Component}Presenter.stories.tsx
│           └── index.ts
├── query/               # データベースクエリ
│   └── {query-name}.ts
├── hooks/               # カスタムフック
│   └── {hook-name}.ts
├── lib/                 # ドメイン固有のユーティリティ
│   └── {util-name}.ts
└── type.ts              # 型定義
```

#### 4.3 実装パターン

##### Container (Server Component)

```tsx
// src/model/{domain}/components/{component}/container/{Component}Container.tsx
import { redirect } from "next/navigation";
import { {Component}Presenter } from "../presenter";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { fetchData } from "@/model/{domain}/query/{query}";

/**
 * {Component}のコンテナ層（Server Component）
 */
export async function {Component}Container() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  const data = await fetchData(user.id);
  return <{Component}Presenter data={data} />;
}
```

##### Presenter (Client Component)

```tsx
// src/model/{domain}/components/{component}/presenter/{Component}Presenter.tsx
"use client";

import { useState } from "react";
import { Button } from "@/common/components/ui/Button";

interface {Component}PresenterProps {
  data: DataType;
}

/**
 * {Component}のプレゼンテーション層（Client Component）
 */
export function {Component}Presenter({ data }: {Component}PresenterProps) {
  const [state, setState] = useState("");

  const handleAction = async () => {
    // Server Actionの呼び出し
  };

  return (
    <div>
      {/* UI実装 */}
    </div>
  );
}
```

##### Server Actions

```tsx
// src/model/{domain}/actions/{action-name}.ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

const schema = z.object({
  field: z.string().min(1),
});

export async function actionName(formData: FormData) {
  // 認証チェック
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  // バリデーション
  const result = schema.safeParse({
    field: formData.get("field"),
  });

  if (!result.success) {
    return { error: result.error.message };
  }

  // データベース操作
  // ...

  // 再検証
  revalidatePath("/path");

  return { success: true };
}
```

##### データベースクエリ

```tsx
// src/model/{domain}/query/{query-name}.ts
import { db } from "@/common/lib/db";
import { tableName } from "@/common/lib/db/schema";
import { eq } from "drizzle-orm";

export async function fetchData(userId: string) {
  const data = await db
    .select()
    .from(tableName)
    .where(eq(tableName.userId, userId));

  return data;
}
```

#### 4.4 TypeScript厳格ルール

- **@ts-ignore は絶対に使用禁止**
- **@ts-expect-error も原則禁止**
- 型エラーは根本的な型定義修正で解決
- Zodを使用したランタイムバリデーション

---

### 5. テスト実装

#### 5.1 ユニットテスト

```tsx
// src/model/{domain}/components/{component}/presenter/{Component}Presenter.test.tsx
import { render, screen } from "@testing-library/react";
import { {Component}Presenter } from "./{Component}Presenter";

describe("{Component}Presenter", () => {
  it("should render correctly", () => {
    render(<{Component}Presenter data={mockData} />);
    expect(screen.getByText("Expected Text")).toBeInTheDocument();
  });
});
```

#### 5.2 E2Eテスト

全テスト対象要素に `data-testid` 属性を追加:

```tsx
<button data-testid="submit-button">Submit</button>
<input data-testid="email-input" type="email" />
```

---

### 6. 品質チェック

```bash
# TypeScript型チェック
npm run type-check

# Lint実行
npm run lint

# テスト実行
npm run test

# ビルド確認
npm run build
```

**チェック項目:**
- [ ] 型エラーが0件
- [ ] Lintエラー・警告が0件
- [ ] ユニットテストがパスしている
- [ ] E2Eテストがパスしている（該当する場合）
- [ ] ビルドが成功している

---

### 7. 実装完了確認

- [ ] Issue の受け入れ基準を全て満たしている
- [ ] Container/Presenterパターンに従っている
- [ ] Server Component優先で実装している
- [ ] 認証チェックが実装されている
- [ ] バリデーションが実装されている
- [ ] エラーハンドリングが統一されている
- [ ] data-testid属性が適切に追加されている
- [ ] Storybookストーリーが作成されている（UIコンポーネントの場合）
- [ ] ドキュメントが更新されている（必要に応じて）

---

### 8. コミット

```bash
# 変更をステージング
git add .

# コミット（Conventional Commits形式）
git commit -m "feat: [実装内容の簡潔な説明]

- 受け入れ基準1の実装
- 受け入れ基準2の実装
- 受け入れ基準3の実装

Closes #[issue-number]"
```

**コミットメッセージの形式:**
- `feat:` - 新機能
- `fix:` - バグ修正
- `refactor:` - リファクタリング
- `test:` - テスト追加・修正
- `docs:` - ドキュメント更新
- `style:` - スタイル修正
- `chore:` - その他の変更

---

## 成功条件

- Issue の受け入れ基準を全て満たしている
- 型チェック・Lintがパスしている
- テストがパスしている
- ビルドが成功している
- 実装ルールに準拠している
- コミットが完了している

---

## 参照ドキュメント

### 実装ルール
- `docs/rules/architecture.md` - アーキテクチャルール
- `docs/rules/components.md` - コンポーネント実装ルール
- `docs/rules/ui-components.md` - UIコンポーネント実装ルール
- `docs/rules/data-fetching.md` - データ取得ルール
- `docs/rules/forms-validation.md` - フォーム・バリデーションルール
- `docs/rules/authentication.md` - 認証実装ルール
- `docs/rules/styling.md` - スタイリング実装ルール
- `docs/rules/error-handling.md` - エラーハンドリングルール
- `docs/rules/testing.md` - テスト実装ルール
- `docs/rules/testing-unit.md` - ユニットテストルール
- `docs/rules/testing-e2e.md` - E2Eテストルール

### タスク
- `docs/tasks/create-issue.md` - Issue作成タスク
- `docs/tasks/create-pull-request.md` - Pull Request作成タスク

### テンプレート
- `docs/templates/concept-template.md` - コンセプトテンプレート
- `docs/templates/issue-template.md` - Issueテンプレート
- `docs/templates/pull-request-template.md` - Pull Requestテンプレート