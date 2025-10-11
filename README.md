# Next.js Template with Claude Code Integration

Claude Code統合によるIssue駆動開発をサポートする、モダンなNext.jsプロジェクトテンプレート

## 特徴

- **Claude Code統合** - 4つのスラッシュコマンドでIssue → 実装 → PR → レビューを自動化
- **実装ルール完備** - `docs/rules/`配下にアーキテクチャ、スタイリング等のルールを整備
- **Container/Presenterパターン** - データ取得とUI表示を明確に分離
- **型安全性** - TypeScript + Zod + Drizzle ORMによる完全な型サポート
- **充実したツール** - Vitest、Playwright、Storybook、ESLint、Prettier

## クイックスタート

```bash
bash setup.sh
```

セットアップスクリプトが依存関係のインストール、環境構築、DB設定まで全て自動実行します。

## 開発ワークフロー

```
/create-issue <実装したい機能>
  ↓ GitHub Issueが作成される

/implement-from-issue <issue番号>
  ↓ ブランチ作成・実装・コミット

/create-pull-request <issue番号>
  ↓ PR作成（Closes #xxx付き）

/pr-review
  ↓ 実装ルールに基づいてレビュー
  ↓ PRマージ時にIssueが自動クローズ
```

## スラッシュコマンド

| コマンド | 説明 |
|---------|------|
| `/create-issue` | GitHub Issueを作成 |
| `/implement-from-issue` | Issueに基づいて実装 |
| `/create-pull-request` | Pull Requestを作成 |
| `/pr-review` | 実装ルールに基づいてレビュー |

詳細は `docs/tasks/` を参照

## Tech Stack

**フレームワーク**: Next.js 15 (App Router) / React 19 / TypeScript 5

**データベース**: PostgreSQL / Drizzle ORM / Supabase

**スタイリング**: Tailwind CSS 4 / tailwind-variants

**フォーム・バリデーション**: React Hook Form / Zod

**テスト**: Vitest / Playwright / Testing Library

**開発ツール**: Storybook / ESLint / Prettier / Husky / Docker

## よく使うコマンド

```bash
# 開発
npm run dev                  # 開発サーバー起動
docker compose --profile dev up  # Docker環境で起動

# データベース
npm run db:push              # スキーマ反映
npm run db:studio            # Drizzle Studio起動

# テスト
npm run test                 # ユニットテスト
npm run test:e2e             # E2Eテスト

# コード品質
npm run lint                 # Lint実行
npm run type-check           # 型チェック

# その他
npm run storybook            # Storybook起動
```

## プロジェクト構成

```
src/
├── app/              # Next.js App Router
├── model/            # ドメインモデル（actions, components, query等）
└── common/           # 共通コード（components, lib, hooks）

docs/
├── rules/            # 実装ルール（architecture, components, styling等）
└── tasks/            # タスク定義（スラッシュコマンドの手順）
```
