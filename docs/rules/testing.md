# テスト戦略

このドキュメントでは、プロジェクト全体のテスト戦略について説明します。

## 目次

- [テストの種類](#テストの種類)
- [テスト対象](#テスト対象)
- [テストツール](#テストツール)
- [ファイル配置](#ファイル配置)
- [テストの使い分け](#テストの使い分け)
- [詳細ドキュメント](#詳細ドキュメント)

---

## テストの種類

このプロジェクトでは3種類のテストを使用します：

1. **ユニットテスト（Vitest + Testing Library）**
   - コンポーネント単位の動作確認
   - 高速実行（数秒〜数十秒）
   - 開発中に頻繁に実行

2. **E2Eテスト（Playwright）**
   - ユーザーフロー全体の動作確認
   - 実ブラウザでの検証
   - 重要な機能の統合テスト

3. **ビジュアルテスト（Storybook）**
   - UIコンポーネントのビジュアル確認
   - デザインシステム構築
   - コンポーネントカタログ

---

## テスト対象

### ユニットテスト（Vitest）

**テスト対象:**
- **Presenter層**: UIコンポーネントのロジック
- **UIコンポーネント**: Button、Input等の共通コンポーネント
- **ユーティリティ関数**: バリデーション、変換関数等

**テスト不要:**
- Container層（Server Component）
- Server Actions
- データフェッチ処理

### E2Eテスト（Playwright）

**テスト対象:**
- **ページ全体のレンダリング**: 実際のブラウザでの表示確認
- **ユーザーフロー**: 認証、フォーム送信、ナビゲーション
- **クリティカルパス**: ユーザーにとって重要な操作フロー
- **クロスブラウザ**: Chromium、Firefox、WebKit

---

## テストツール

| ツール | 用途 | 実行速度 | 実行頻度 |
|--------|------|----------|----------|
| **Vitest** | ユニットテスト | 高速 | 常時 |
| **Testing Library** | React コンポーネントテスト | 高速 | 常時 |
| **Playwright** | E2Eテスト | 低速 | CI/CD、主要変更時 |
| **Storybook** | UIカタログ | - | 開発時 |

---

## ファイル配置

### ユニットテスト

テストファイルはコンポーネントと同じディレクトリに配置:

```
src/model/todo/components/todo-form/presenter/
├── TodoFormPresenter.tsx          # コンポーネント本体
├── TodoFormPresenter.test.tsx     # ユニットテスト
├── TodoFormPresenter.stories.tsx  # Storybook
└── index.ts
```

### E2Eテスト

E2Eテストは専用ディレクトリに配置:

```
e2e/
├── home.spec.ts              # ホームページのテスト
├── auth.spec.ts              # 認証フローのテスト
├── todos.spec.ts             # TODO機能のテスト
└── helpers/
    └── auth.ts               # 認証ヘルパー関数
```

---

## テストの使い分け

### ユニットテスト（Vitest）を使うケース

- コンポーネントの基本的な動作確認
- バリデーションロジックのテスト
- エッジケースのカバー
- 高速フィードバックが必要な開発時

**実行:**
```bash
npm run test          # すべてのテストを実行
npm run test:watch    # ウォッチモード
npm run test:ui       # UIモード
```

### E2Eテスト（Playwright）を使うケース

- ユーザーフロー全体の動作確認
- 複数ページにまたがる操作のテスト
- クロスブラウザでの動作確認
- 本番環境に近い環境でのテスト

**実行:**
```bash
npm run test:e2e           # すべてのE2Eテストを実行
npm run test:e2e:ui        # UIモード（推奨）
npm run test:e2e:headed    # ブラウザを表示して実行
npm run test:e2e:debug     # デバッグモード
```

### Storybookを使うケース

- UIコンポーネントのビジュアル確認
- デザインシステムの構築
- コンポーネントのドキュメント作成
- 複数の状態を一覧表示

**実行:**
```bash
npm run storybook          # 開発サーバー起動
npm run build-storybook    # ビルド
```

---

## テストピラミッド

```
        /\
       /  \      E2E (少ない)
      /----\     - クリティカルなユーザーフロー
     /      \    - 主要な統合テスト
    /--------\
   /          \  ユニット (多い)
  /____________\ - コンポーネントテスト
                 - ユーティリティ関数
```

**推奨バランス:**
- ユニットテスト: 70-80%
- E2Eテスト: 10-20%
- その他: 10%

---

## ベストプラクティス

### 1. テストの独立性

各テストは独立して実行可能であるべき:

```tsx
// ❌ 悪い例: テスト間で状態を共有
let sharedState = "";

it("test 1", () => {
  sharedState = "value";
});

it("test 2", () => {
  expect(sharedState).toBe("value"); // test 1に依存
});

// ✅ 良い例: 各テストで独立した状態
it("test 1", () => {
  const state = "value";
  expect(state).toBe("value");
});

it("test 2", () => {
  const state = "value";
  expect(state).toBe("value");
});
```

### 2. わかりやすいテスト名

```tsx
// ✅ 良い例
it("clears input after form submission")
it("does not submit when input is empty")
it("shows error when password is too short")

// ❌ 悪い例
it("works correctly")
it("test 1")
```

### 3. AAA パターン

```tsx
it("handles click event", async () => {
  // Arrange: セットアップ
  const handleClick = vi.fn();
  render(<Button onClick={handleClick}>Click</Button>);

  // Act: アクション
  await userEvent.click(screen.getByRole("button"));

  // Assert: アサーション
  expect(handleClick).toHaveBeenCalledTimes(1);
});
```

---

## チェックリスト

### 新機能追加時

- [ ] ユニットテストを作成（Presenter層、ユーティリティ）
- [ ] Storybookストーリーを作成
- [ ] 必要に応じてE2Eテストを作成（クリティカルパス）
- [ ] テストが独立して実行可能か確認
- [ ] CIでテストが通ることを確認

### リファクタリング時

- [ ] 既存のテストが通ることを確認
- [ ] 新しいテストケースを追加（必要に応じて）
- [ ] テストカバレッジを確認

---

## 詳細ドキュメント

各テストの詳細な実装方法については、以下のドキュメントを参照してください：

- **[ユニットテスト](./testing-unit.md)** - Vitest、Testing Library、Storybookの詳細
- **[E2Eテスト](./testing-e2e.md)** - Playwrightの詳細

---

## まとめ

テスト戦略のポイント:

1. **ユニットテスト（Vitest）**: コンポーネント単位の動作確認、高速実行
2. **E2Eテスト（Playwright）**: ユーザーフロー全体の動作確認、実ブラウザでの検証
3. **Storybook**: UIコンポーネントのビジュアル確認、デザインシステム構築

それぞれの特性を活かし、適切なテスト戦略を採用してください。