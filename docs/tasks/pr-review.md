# Pull Requestレビュータスク

## 概要

Pull Requestの変更内容を確認し、プロジェクトの実装ルールとベストプラクティスに準拠しているかをレビューするタスク

---

## 実行手順

### 1. PR情報の取得

```bash
# PR番号の場合
gh pr view [pr-number]

# PR URLの場合
gh pr view [pr-url]
```

**確認事項:**
- PRタイトル、概要を確認
- 関連Issueの確認（あれば）
- 変更の目的と背景の理解

---

### 2. 変更内容の確認

```bash
# 変更ファイルの確認
gh pr diff [pr-number]

# コミット履歴の確認
gh pr view [pr-number] --json commits

# 変更されたファイル一覧
gh pr view [pr-number] --json files
```

**確認事項:**
- 追加・修正・削除されたファイルの確認
- 変更の影響範囲の特定
- コードの変更内容の理解

---

### 3. ルール準拠チェック

`docs/rules/`配下のルールドキュメントに基づいてレビューを実施:

#### 3.1 アーキテクチャ (`docs/rules/architecture.md`)

- [ ] Container/Presenterパターンに従っているか
- [ ] Server Component優先の原則を守っているか
- [ ] ドメイン駆動設計に沿っているか
- [ ] 適切なディレクトリ構造か (`src/model/{domain}/`)

#### 3.2 コンポーネント (`docs/rules/components.md`)

- [ ] コンポーネント設計の原則に従っているか
- [ ] 適切にContainer/Presenterに分離されているか
- [ ] propsの型定義が適切か
- [ ] JSDocコメントが記載されているか

#### 3.3 データフェッチング (`docs/rules/data-fetching.md`)

- [ ] Server Actionsが適切に使用されているか
- [ ] レイヤー分離（Server Action → Query → Database）が守られているか
- [ ] 型安全なフェッチ（Zodバリデーション）が実装されているか
- [ ] revalidatePathでキャッシュ無効化が適切に行われているか
- [ ] エラーハンドリングが実装されているか

#### 3.4 データベース設計 (`docs/rules/database.md`)

- [ ] スキーマ定義が適切か（`schema.ts`）
- [ ] UUIDを主キーとして使用しているか
- [ ] タイムスタンプフィールドが含まれているか（`createdAt`、`updatedAt`）
- [ ] 外部キー参照とカスケード設定が適切か
- [ ] 型推論（`$inferSelect`、`$inferInsert`）が活用されているか
- [ ] マイグレーションファイルが生成されているか（`npm run db:generate`）
- [ ] シードデータが適切に定義されているか（`seed/`ディレクトリ）
- [ ] シード挿入の依存関係と順序が適切か

#### 3.5 フォーム・バリデーション (`docs/rules/forms-validation.md`)

- [ ] React Hook Formが使用されているか
- [ ] バリデーション定数・関数が適切に定義されているか
- [ ] エラーメッセージが適切に表示されているか
- [ ] カスタムフックでロジックが分離されているか

#### 3.6 スタイリング (`docs/rules/styling.md`)

- [ ] Tailwind CSS v4の`@theme`ディレクティブが使用されているか
- [ ] `:root`で定義されたカラー変数のみを`@theme`で参照しているか
- [ ] tailwind-variantsでバリアント管理されているか
- [ ] セマンティックカラーが使用されているか
- [ ] Textコンポーネントのcolorに正しい値が使用されているか

#### 3.7 認証 (`docs/rules/authentication.md`)

- [ ] 認証が必要なページで認証チェックが実装されているか
- [ ] getCurrentUser()が適切に使用されているか
- [ ] 未認証時のリダイレクトが実装されているか

#### 3.8 エラーハンドリング (`docs/rules/error-handling.md`)

- [ ] カスタムエラークラスが使用されているか
- [ ] エラーが適切にキャッチされているか
- [ ] ユーザーフレンドリーなエラーメッセージが表示されているか

#### 3.9 テスト (`docs/rules/testing.md`, `testing-unit.md`, `testing-e2e.md`)

- [ ] Presenterコンポーネントのユニットテストが実装されているか
- [ ] テスト対象要素に`data-testid`属性が追加されているか
- [ ] 必要に応じてE2Eテストが実装されているか

---

### 4. ベストプラクティスチェック

#### 4.1 TypeScript

- [ ] 型エラーが0件
- [ ] `@ts-ignore`や`@ts-expect-error`が使用されていない
- [ ] any型が使用されていない（やむを得ない場合を除く）
- [ ] 適切な型定義・型推論が行われている

#### 4.2 コード品質

- [ ] 関数・変数の命名が適切
- [ ] コメントが適切に記載されている（複雑なロジックなど）
- [ ] DRY原則に従っている（重複コードがない）
- [ ] 関数が適切な粒度に分割されている

#### 4.3 パフォーマンス

- [ ] 不要なre-renderが発生しない実装か
- [ ] useMemoやuseCallbackが適切に使用されているか
- [ ] Server Componentで可能な処理がClient Componentになっていないか

#### 4.4 セキュリティ

- [ ] 認証・認可が適切に実装されているか
- [ ] ユーザー入力のバリデーションが実装されているか
- [ ] SQLインジェクション対策がされているか（ORMの適切な使用）

---

### 5. チェックリスト確認

`docs/rules/checklist.md`の該当項目を確認:

- [ ] チェックリストの該当項目を全て満たしているか
- [ ] 必要なドキュメントが更新されているか

---

### 6. レビューコメントの作成

**フィードバック形式:**

```markdown
## レビュー結果

### ✅ 良い点
- [具体的な良い実装やアプローチを記載]

### ⚠️ 改善提案
- [ルールやベストプラクティスに基づいた改善提案を記載]
- 参照: `docs/rules/[該当ファイル]`

### ❌ 必須修正
- [ルール違反や重大な問題を記載]
- 参照: `docs/rules/[該当ファイル]`

### 📝 質問・確認事項
- [実装意図の確認や代替案の検討]
```

---

### 7. レビュー投稿

```bash
# レビューコメントを投稿
gh pr review [pr-number] --comment --body "[レビューコメント]"

# 変更要求
gh pr review [pr-number] --request-changes --body "[レビューコメント]"

# 承認
gh pr review [pr-number] --approve --body "[レビューコメント]"
```

---

## 成功条件

- [ ] 全ての変更内容を確認している
- [ ] `docs/rules/`の該当ルールに基づいてレビューしている
- [ ] ベストプラクティスに沿っているか確認している
- [ ] 具体的で建設的なフィードバックを提供している
- [ ] 該当するルールドキュメントへの参照を含めている

---

## 参照ドキュメント

- `docs/rules/` - 実装ルール全般
- `docs/rules/checklist.md` - 実装チェックリスト
- `docs/rules/architecture.md` - アーキテクチャルール
- `docs/rules/components.md` - コンポーネント実装ルール
- `docs/rules/data-fetching.md` - データフェッチングルール
- `docs/rules/database.md` - データベース設計ルール
- `docs/rules/forms-validation.md` - フォーム・バリデーションルール
- `docs/rules/styling.md` - スタイリングルール
- `docs/rules/authentication.md` - 認証実装ルール
- `docs/rules/error-handling.md` - エラーハンドリングルール
- `docs/rules/testing.md` - テスト実装ルール
