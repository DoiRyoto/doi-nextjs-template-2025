# データベース設計ルール

このドキュメントでは、データベーススキーマ、マイグレーション、シード（初期データ）の実装ガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [データベーススキーマ定義](#データベーススキーマ定義)
- [マイグレーション](#マイグレーション)
- [シード（初期データ）](#シード初期データ)
- [データベース操作コマンド](#データベース操作コマンド)
- [ベストプラクティス](#ベストプラクティス)

---

## 基本原則

### 1. Drizzle ORMの使用

このプロジェクトでは**Drizzle ORM**を使用してデータベースを管理します。

**主な利点:**
- TypeScriptファーストの型安全なORM
- シンプルで直感的なAPI
- 優れたパフォーマンス
- マイグレーションの自動生成

### 2. スキーマファースト設計

- スキーマ定義を単一ファイル（`schema.ts`）で管理
- Drizzle ORMの型推論を活用
- マイグレーションは自動生成

### 3. シードデータの管理

- 開発環境用のシードデータを提供
- モジュール化された構成
- 依存関係を考慮した挿入順序

---

## データベーススキーマ定義

### スキーマファイルの配置

```
src/common/lib/db/
├── index.ts         # データベース接続
├── schema.ts        # スキーマ定義（すべてのテーブル）
└── seed/            # シードデータ
    ├── index.ts
    ├── users.ts
    └── todos.ts
```

### スキーマ定義の基本構造

```tsx
// src/common/lib/db/schema.ts
import { pgTable, varchar, timestamp, boolean, text, uuid } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 255 }),
  email: varchar({ length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const todosTable = pgTable("todos", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text().notNull(),
  completed: boolean().default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

### データ型の選択

Drizzle ORMで使用できる主なデータ型:

| データ型 | 用途 | 例 |
|---------|------|---|
| `uuid()` | 一意なID（推奨） | ユーザーID、TodoID |
| `varchar({ length })` | 文字列（長さ制限あり） | 名前、メールアドレス |
| `text()` | 長い文字列 | コメント、説明 |
| `boolean()` | 真偽値 | completed、isActive |
| `integer()` | 整数 | カウント、順序 |
| `timestamp()` | 日時 | 作成日時、更新日時 |
| `json()` | JSON | 設定、メタデータ |

### カラムの修飾子

```tsx
export const exampleTable = pgTable("example", {
  // 主キー（UUID、自動生成）
  id: uuid().primaryKey().defaultRandom(),

  // NOT NULL制約
  name: varchar({ length: 255 }).notNull(),

  // UNIQUE制約
  email: varchar({ length: 255 }).unique(),

  // デフォルト値
  isActive: boolean().default(true).notNull(),

  // 自動生成のタイムスタンプ
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

### リレーション（外部キー）

```tsx
export const todosTable = pgTable("todos", {
  id: uuid().primaryKey().defaultRandom(),

  // 外部キー参照
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, {
      onDelete: "cascade"  // ユーザー削除時にTodoも削除
    }),

  title: text().notNull(),
  // ...
});
```

**外部キーのオプション:**
- `onDelete: "cascade"` - 親レコード削除時に子レコードも削除
- `onDelete: "set null"` - 親レコード削除時に子レコードの外部キーをNULLに設定
- `onDelete: "restrict"` - 子レコードが存在する場合は親レコードの削除を拒否

### 型推論

Drizzle ORMのスキーマから型を自動生成:

```tsx
// src/model/todo/type.ts
import { todosTable } from "@/common/lib/db/schema";
import { z } from "zod";

/**
 * Todoアイテムの型定義（SELECT時）
 */
export type Todo = typeof todosTable.$inferSelect;

/**
 * 新規Todoアイテムの型定義（INSERT時）
 */
export type NewTodo = typeof todosTable.$inferInsert;

/**
 * TodoのZodスキーマ（バリデーション用）
 */
export const todoSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1),
  completed: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
```

---

## マイグレーション

### マイグレーションとは

マイグレーションは、データベーススキーマの変更履歴を管理する仕組みです。

### Drizzle Kit設定

```tsx
// drizzle.config.ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',                        // マイグレーションファイルの出力先
  schema: './src/common/lib/db/schema.ts', // スキーマファイルのパス
  dialect: 'postgresql',                   // データベースの種類
  dbCredentials: {
    url: process.env.DATABASE_URL || '',   // データベース接続URL
  },
});
```

### マイグレーションファイルの生成

スキーマファイル（`schema.ts`）を変更した後、以下のコマンドでマイグレーションを生成:

```bash
npm run db:generate
```

生成されるファイル:

```
drizzle/
├── 0000_nice_umar.sql           # SQLマイグレーションファイル
└── meta/
    ├── 0000_snapshot.json       # スキーマのスナップショット
    └── _journal.json            # マイグレーション履歴
```

### マイグレーションの実行

```bash
# 本番環境に適用（慎重に実行）
npm run db:migrate

# 開発環境に適用（スキーマを直接プッシュ）
npm run db:push
```

**`db:migrate` vs `db:push`:**
- **`db:migrate`**: マイグレーションファイルを使用して段階的に適用（本番推奨）
- **`db:push`**: スキーマを直接データベースに反映（開発環境のみ）

### マイグレーションの例

#### 1. テーブルの追加

```tsx
// schema.tsに新しいテーブルを追加
export const postsTable = pgTable("posts", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: varchar({ length: 255 }).notNull(),
  content: text().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

```bash
# マイグレーション生成
npm run db:generate

# 適用
npm run db:push
```

#### 2. カラムの追加

```tsx
// 既存のテーブルにカラムを追加
export const todosTable = pgTable("todos", {
  id: uuid().primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text().notNull(),
  completed: boolean().default(false).notNull(),
  priority: varchar({ length: 20 }).default("medium").notNull(), // 追加
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

---

## シード（初期データ）

### シードデータとは

開発環境やテスト環境で使用する初期データのことです。

### ディレクトリ構造

```
src/common/lib/db/seed/
├── index.ts      # シードモジュールのエクスポート
├── users.ts      # ユーザーのシードデータ
└── todos.ts      # Todoのシードデータ

seed.ts           # シード実行スクリプト（プロジェクトルート）
```

### シードデータの実装

#### ユーザーのシードデータ

```tsx
// src/common/lib/db/seed/users.ts
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { usersTable } from '../schema';

/**
 * ユーザーのシードデータ
 */
export const userSeedData = [
  {
    name: 'John Doe',
    email: 'john@example.com',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
  },
  {
    name: 'Bob Johnson',
    email: 'bob@example.com',
  },
];

/**
 * ユーザーテーブルにシードデータを挿入
 * @param db - Drizzle データベースインスタンス
 * @returns 挿入されたユーザーの配列
 */
export async function seedUsers(db: PostgresJsDatabase) {
  console.log('  👤 Seeding users...');

  const insertedUsers = await db
    .insert(usersTable)
    .values(userSeedData)
    .returning();

  console.log(`  ✅ Inserted ${insertedUsers.length} users`);

  return insertedUsers;
}
```

#### Todoのシードデータ（外部キー依存）

```tsx
// src/common/lib/db/seed/todos.ts
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { todosTable } from '../schema';

/**
 * Todoのシードデータテンプレート
 */
const todoSeedTemplates = [
  { title: 'Learn Next.js App Router', completed: true },
  { title: 'Build a Todo application', completed: false },
  { title: 'Set up Drizzle ORM', completed: true },
  { title: 'Deploy to production', completed: false },
  { title: 'Write unit tests', completed: false },
  { title: 'Create API documentation', completed: false },
  { title: 'Review code quality', completed: true },
  { title: 'Design database schema', completed: true },
  { title: 'Implement authentication', completed: false },
  { title: 'Set up CI/CD pipeline', completed: false },
];

/**
 * Todoのシードデータを生成する関数
 * @param userIds - 挿入されたユーザーのID配列
 * @returns Todoのシードデータ配列
 */
export function generateTodoSeedData(userIds: string[]) {
  if (userIds.length === 0) {
    throw new Error('User IDs are required to generate todo seed data');
  }

  // ユーザーIDをラウンドロビン方式で割り当て
  return todoSeedTemplates.map((template, index) => ({
    userId: userIds[index % userIds.length],
    title: template.title,
    completed: template.completed,
  }));
}

/**
 * Todoテーブルにシードデータを挿入
 * @param db - Drizzle データベースインスタンス
 * @param userIds - 挿入されたユーザーのID配列
 * @returns 挿入されたTodoの配列
 */
export async function seedTodos(db: PostgresJsDatabase, userIds: string[]) {
  console.log('  📝 Seeding todos...');

  const todoSeedData = generateTodoSeedData(userIds);

  const insertedTodos = await db
    .insert(todosTable)
    .values(todoSeedData)
    .returning();

  console.log(`  ✅ Inserted ${insertedTodos.length} todos`);

  return insertedTodos;
}
```

#### シードモジュールのエクスポート

```tsx
// src/common/lib/db/seed/index.ts
/**
 * データベースシードモジュール
 * 各モデルのシードデータと挿入関数をエクスポート
 */
export * from './users';
export * from './todos';
```

### シード実行スクリプト

```tsx
// seed.ts（プロジェクトルート）
import * as dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { seedUsers, seedTodos } from './src/common/lib/db/seed';

dotenv.config();

/**
 * データベースにシードデータを投入するメイン関数
 */
const seedData = async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  const client = postgres(databaseUrl);
  const db = drizzle(client);

  console.log('🌱 Seeding database...');

  try {
    // ユーザーを挿入（外部キー依存なし）
    const insertedUsers = await seedUsers(db);
    const userIds = insertedUsers.map((user) => user.id);

    // Todoを挿入（ユーザーIDが必要）
    await seedTodos(db, userIds);

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await client.end();
  }
};

seedData();
```

### シードデータの実行

```bash
npm run db:seed
```

**実行順序:**
1. ユーザーを挿入
2. 挿入されたユーザーのIDを取得
3. TodoにユーザーIDを関連付けて挿入

---

## データベース操作コマンド

### 開発環境

```bash
# スキーマからマイグレーションファイルを生成
npm run db:generate

# マイグレーションを適用（本番環境向け）
npm run db:migrate

# スキーマを直接プッシュ（開発環境のみ）
npm run db:push

# Drizzle Studioを起動（GUIでデータベース管理）
npm run db:studio

# シードデータを投入
npm run db:seed
```

### Drizzle Studio

Drizzle Studioは、データベースを視覚的に管理するためのGUIツールです。

```bash
npm run db:studio
```

ブラウザで `https://local.drizzle.studio` にアクセスすると、以下が可能:
- テーブルの閲覧
- レコードの追加・編集・削除
- SQLクエリの実行
- スキーマの確認

---

## ベストプラクティス

### 1. スキーマ設計

**UUIDを主キーとして使用:**
```tsx
id: uuid().primaryKey().defaultRandom()
```

**タイムスタンプを必ず含める:**
```tsx
createdAt: timestamp("created_at").defaultNow().notNull()
updatedAt: timestamp("updated_at").defaultNow().notNull()
```

**適切な外部キー制約:**
```tsx
userId: uuid("user_id")
  .notNull()
  .references(() => usersTable.id, { onDelete: "cascade" })
```

### 2. マイグレーション管理

**変更前に必ずバックアップ:**
- 本番環境でマイグレーションを実行する前にデータベースをバックアップ

**段階的な変更:**
- 一度に複数の大きな変更を行わない
- 各変更ごとにマイグレーションを生成

**ロールバック戦略:**
- マイグレーションの取り消し方法を事前に検討

### 3. シードデータ

**環境ごとの管理:**
- 開発環境用のシードデータは豊富に
- テスト環境用のシードデータは予測可能に
- 本番環境ではシードを実行しない

**依存関係の明示:**
- 外部キー依存がある場合は挿入順序を明確に
- エラーハンドリングを適切に実装

**リセット可能な設計:**
```bash
# データベースをリセットしてシード
npm run db:push && npm run db:seed
```

### 4. 型安全性

**型推論を活用:**
```tsx
export type Todo = typeof todosTable.$inferSelect;
export type NewTodo = typeof todosTable.$inferInsert;
```

**Zodスキーマでバリデーション:**
```tsx
export const todoSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  completed: z.boolean(),
});
```

### 5. パフォーマンス

**インデックスの追加:**
```tsx
export const todosTable = pgTable("todos", {
  // カラム定義
}, (table) => ({
  userIdIdx: index("user_id_idx").on(table.userId),
}));
```

**クエリの最適化:**
- 必要なカラムのみをSELECT
- JOIN使用時は適切な制限を設定

---

## まとめ

データベース設計のポイント:

1. **Drizzle ORM**: TypeScriptファーストの型安全なデータベース管理
2. **スキーマ定義**: 単一ファイルで管理し、型推論を活用
3. **マイグレーション**: 変更履歴を管理し、段階的に適用
4. **シードデータ**: 開発・テスト環境用の初期データを用意
5. **ベストプラクティス**: UUID主キー、タイムスタンプ、適切な制約

これらの原則に従うことで、保守性の高いデータベース設計を実現できます。