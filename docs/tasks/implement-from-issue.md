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
- **Issueタイトル、概要、受け入れ基準を確認**
- **要件の理解（As-is/To-beの把握）**
- **Issueに記載された実装方針を確認（最重要）**
  - Issue内の実装方針に従うことを最優先
  - 技術的な判断や設計上の決定はIssueの方針に準拠
- 影響範囲の特定

---

### 2. ブランチ作成・切り替え

Issue番号とタイトルから適切なブランチ名を生成し、新しいブランチを作成します。

```bash
# ブランチ名の形式: feature/issue-{番号}-{簡単な説明}
# 例: feature/issue-123-add-user-profile

git checkout -b feature/issue-{番号}-{説明}
```

**ブランチ命名規則:**
- `feature/issue-{番号}-{説明}` - 新機能
- `fix/issue-{番号}-{説明}` - バグ修正
- `refactor/issue-{番号}-{説明}` - リファクタリング

**注意事項:**
- ブランチ名はケバブケース（小文字・ハイフン区切り）
- 説明は簡潔に（3-5単語程度）
- 日本語は使わず英語で命名

---

### 3. コードベース調査

既存の実装パターンと構造を理解します。

**調査項目:**
- 関連ドメインの確認 (`src/model/{domain}/`)
- 既存コンポーネントの調査
- データベーススキーマの確認
- Server Actionsの実装状況
- 認証フローの確認

---

### 4. 実装計画の作成

**タスク分解:**
- TodoWriteツールで実装タスクを構造化
- **Issueの受け入れ基準と実装方針を元にタスク分解**
- 実装順序の決定（依存関係を考慮）

---

### 5. 実装実行

**重要: Issueに記載された実装方針を最優先に従ってください**

#### 実装時の参照ドキュメント

必要に応じて以下のルールドキュメントを参照:

- `docs/rules/architecture.md` - アーキテクチャパターン
- `docs/rules/components.md` - コンポーネント設計
- `docs/rules/data-fetching.md` - データ取得パターン
- `docs/rules/database.md` - データベース設計・スキーマ・マイグレーション・シード
- `docs/rules/forms-validation.md` - フォーム実装
- `docs/rules/styling.md` - スタイリング
- `docs/rules/authentication.md` - 認証
- `docs/rules/error-handling.md` - エラーハンドリング
- `docs/rules/testing.md` - テスト実装
- `docs/rules/checklist.md` - 実装チェックリスト

---

### 6. テスト実装

- ユニットテスト: Presenterコンポーネントのテストを作成
- E2Eテスト: 必要に応じてE2Eテストを作成
- テスト対象要素に `data-testid` 属性を追加

詳細は `docs/rules/testing.md`、`docs/rules/testing-unit.md`、`docs/rules/testing-e2e.md` を参照

---

### 7. 品質チェック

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

### 8. 実装完了確認

**最重要:**
- [ ] **Issue の受け入れ基準を全て満たしている**
- [ ] **Issueに記載された実装方針に従っている**

**品質チェック:**
- [ ] 型チェックがパスしている
- [ ] Lintエラー・警告が0件
- [ ] テストがパスしている
- [ ] ビルドが成功している
- [ ] `docs/rules/checklist.md`の該当項目を確認済み

---

### 9. コミット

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

1. **Issueの受け入れ基準を全て満たしている（最重要）**
2. **Issueに記載された実装方針に従っている**
3. 型チェック・Lintがパスしている
4. テストがパスしている
5. ビルドが成功している
6. コミットが完了している

---

## 参照ドキュメント

実装時に必要に応じて参照:
- `docs/rules/` - 実装ルール全般
- `docs/rules/checklist.md` - 実装チェックリスト