# E2Eテスト実装ガイド

このドキュメントでは、Playwrightを使ったE2Eテストの実装方法を説明します。

## 目次

- [基本原則](#基本原則)
- [設定](#設定)
- [テストの実行](#テストの実行)
- [基本的なテスト](#基本的なテスト)
- [認証フローのテスト](#認証フローのテスト)
- [ヘルパー関数の作成](#ヘルパー関数の作成)
- [ロケーター](#ロケーター)
- [待機とアサーション](#待機とアサーション)
- [ベストプラクティス](#ベストプラクティス)
- [チェックリスト](#チェックリスト)

---

## 基本原則

E2Eテストでは、実際のユーザーが操作する流れをブラウザ上でテストします。

### テスト対象

- **ページ全体のレンダリング**: 実際のブラウザでの表示確認
- **ユーザーフロー**: 認証、フォーム送信、ナビゲーション
- **複数のコンポーネント間の連携**: 統合的な動作確認
- **実際のブラウザでの動作確認**: Chromium、Firefox、WebKit

### 推奨事項

- **クリティカルなユーザーフローを優先**: すべての画面ではなく重要な機能に集中
- **認証が必要なテストは適切にスキップ**: `test.skip`で明示的に管理
- **複数のブラウザでテスト実行**: クロスブラウザ対応を確認
- **テストデータの準備とクリーンアップ**: 各テストで独立した環境を用意

### ファイル配置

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

## 設定

### playwright.config.ts

```tsx
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
```

### 主要な設定項目

- `testDir`: テストファイルのディレクトリ
- `fullyParallel`: テストを並列実行
- `retries`: CI環境では2回リトライ
- `trace`: 失敗時のみトレースを記録
- `screenshot`: 失敗時のみスクリーンショットを保存
- `webServer`: テスト前に開発サーバーを起動

---

## テストの実行

```bash
# すべてのE2Eテストを実行
npm run test:e2e

# UIモードで実行（推奨）
npm run test:e2e:ui

# ブラウザを表示して実行
npm run test:e2e:headed

# デバッグモード
npm run test:e2e:debug

# レポート表示
npm run test:e2e:report
```

---

## 基本的なテスト

### ホームページのテスト

```tsx
// e2e/home.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('should display the home page correctly', async ({ page }) => {
    await page.goto('/');

    // Check if Next.js logo is visible
    await expect(page.locator('img[alt="Next.js logo"]')).toBeVisible();

    // Check if the main content is visible
    await expect(page.getByText('Get started by editing')).toBeVisible();
  });

  test('should have external links', async ({ page }) => {
    await page.goto('/');

    const deployLink = page.getByRole('link', { name: /deploy now/i });
    await expect(deployLink).toBeVisible();
    await expect(deployLink).toHaveAttribute('href', /vercel.com/);
  });

  test('should have footer links', async ({ page }) => {
    await page.goto('/');

    // Check footer links
    await expect(page.getByRole('link', { name: /learn/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /examples/i })).toBeVisible();
    await expect(page.getByText('Go to nextjs.org')).toBeVisible();
  });
});
```

---

## 認証フローのテスト

### サインインページ

```tsx
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test.describe('Sign In Page', () => {
    test('should display sign in form', async ({ page }) => {
      await page.goto('/signin');

      // Check page title
      await expect(page.getByRole('heading', { name: 'サインイン' })).toBeVisible();

      // Check form fields
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.locator('#password')).toBeVisible();

      // Check submit button
      await expect(page.getByRole('button', { name: 'サインイン' })).toBeVisible();

      // Check sign up link
      const signUpLink = page.getByRole('link', { name: 'サインアップ' });
      await expect(signUpLink).toBeVisible();
      await expect(signUpLink).toHaveAttribute('href', '/signup');
    });

    test('should show validation errors for empty fields', async ({ page }) => {
      await page.goto('/signin');

      // Click submit without filling form
      await page.getByRole('button', { name: 'サインイン' }).click();

      // Check for validation errors
      await expect(page.getByText('メールアドレスを入力してください')).toBeVisible();
    });
  });
});
```

### サインアップページ

```tsx
test.describe('Sign Up Page', () => {
  test('should validate password confirmation match', async ({ page }) => {
    await page.goto('/signup');

    // Fill form with mismatched passwords
    await page.locator('#email').fill('test@example.com');
    await page.locator('#password').fill('password123');
    await page.locator('#confirmPassword').fill('different123');

    await page.getByRole('button', { name: 'サインアップ' }).click();

    // Check for password mismatch error
    await expect(page.getByText('パスワードが一致しません')).toBeVisible();
  });

  test('should validate minimum password length', async ({ page }) => {
    await page.goto('/signup');

    // Fill form with short password
    await page.locator('#email').fill('test@example.com');
    await page.locator('#password').fill('123');
    await page.locator('#confirmPassword').fill('123');

    await page.getByRole('button', { name: 'サインアップ' }).click();

    // Check for password length error
    await expect(page.getByText(/パスワードは.*文字以上で入力してください/)).toBeVisible();
  });
});
```

### ページ間ナビゲーション

```tsx
test.describe('Navigation between auth pages', () => {
  test('should navigate from sign in to sign up', async ({ page }) => {
    await page.goto('/signin');

    // Click sign up link
    await page.getByRole('link', { name: 'サインアップ' }).click();

    // Check we're on sign up page
    await expect(page).toHaveURL('/signup');
    await expect(page.getByRole('heading', { name: 'サインアップ' })).toBeVisible();
  });

  test('should navigate from sign up to sign in', async ({ page }) => {
    await page.goto('/signup');

    // Click sign in link
    await page.getByRole('link', { name: 'サインイン' }).click();

    // Check we're on sign in page
    await expect(page).toHaveURL('/signin');
    await expect(page.getByRole('heading', { name: 'サインイン' })).toBeVisible();
  });
});
```

---

## ヘルパー関数の作成

認証など共通の操作はヘルパー関数として切り出します:

```tsx
// e2e/helpers/auth.ts
import { Page } from '@playwright/test';

/**
 * Helper function to sign in a test user
 */
export async function signIn(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/signin');

  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);

  await page.getByRole('button', { name: 'サインイン' }).click();
}

/**
 * Helper function to sign up a test user
 */
export async function signUp(
  page: Page,
  email: string,
  password: string
): Promise<void> {
  await page.goto('/signup');

  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#confirmPassword').fill(password);

  await page.getByRole('button', { name: 'サインアップ' }).click();
}

/**
 * Helper function to sign out
 */
export async function signOut(page: Page): Promise<void> {
  await page.context().clearCookies();
}

/**
 * Generate a unique test user email
 */
export function generateTestEmail(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  return `test-${timestamp}-${random}@example.com`;
}

/**
 * Constants for test credentials
 */
export const TEST_USER = {
  email: 'test@example.com',
  password: 'testpassword123',
};
```

### 認証が必要なテスト

認証が必要なテストは、認証機能の実装が完了するまで`test.skip`でスキップします:

```tsx
// e2e/todos.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Todos Page', () => {
  test('should display the todos page when authenticated', async ({ page }) => {
    await page.goto('/todos');

    const url = page.url();

    // Check if we're on the todos page or redirected to signin
    if (url.includes('/todos')) {
      await expect(page.getByRole('heading', { name: 'My Todos' })).toBeVisible();
    } else {
      expect(url).toContain('/signin');
    }
  });

  test.skip('should add a new todo', async ({ page }) => {
    // Skip this test as it requires authentication
    await page.goto('/todos');

    // Fill in the todo title
    const input = page.getByPlaceholder('Add a new todo...');
    await input.fill('Test Todo Item');

    // Click the add button
    await page.getByRole('button', { name: 'Add' }).click();

    // Check if the todo was added
    await expect(page.getByText('Test Todo Item')).toBeVisible();
  });

  test.skip('should toggle todo completion', async ({ page }) => {
    // Skip this test as it requires authentication and existing todos
    await page.goto('/todos');

    const checkbox = page.locator('input[type="checkbox"]').first();
    const initialChecked = await checkbox.isChecked();

    await checkbox.click();
    await page.waitForTimeout(500);

    const newChecked = await checkbox.isChecked();
    expect(newChecked).toBe(!initialChecked);
  });
});
```

---

## ロケーター

### 優先順位

Playwrightの推奨する優先順位:

1. **getByRole**: アクセシビリティロール（最優先）
2. **getByLabel**: ラベルテキスト
3. **getByPlaceholder**: プレースホルダー
4. **getByText**: テキストコンテンツ
5. **getByTestId**: 最終手段

```tsx
// ✅ 良い例
page.getByRole('button', { name: /submit/i });
page.getByLabel('Email');
page.getByPlaceholder('Enter your email');

// ❌ 避けるべき例
page.locator('#submit-button');
page.locator('.email-input');
```

### 複雑なロケーター

```tsx
// 特定の要素内で検索
const todoItem = page.locator('div:has-text("Buy groceries")');
const deleteButton = todoItem.getByRole('button', { name: 'Delete' });

// 複数の条件
const activeButton = page.getByRole('button', {
  name: 'Submit',
  disabled: false
});

// 正規表現を使用
const errorMessage = page.getByText(/エラー|失敗/);
```

---

## 待機とアサーション

### 自動待機

Playwrightは要素が表示されるまで自動的に待機します:

```tsx
// 要素が表示されるまで自動的に待機
await expect(page.getByText('Loading...')).toBeVisible();

// 要素が消えるまで待機
await expect(page.getByText('Loading...')).not.toBeVisible();

// URLの変化を待機
await expect(page).toHaveURL('/dashboard');

// テキストが含まれることを確認
await expect(page.getByRole('main')).toContainText('Welcome');
```

### カスタムタイムアウト

```tsx
// デフォルトは30秒、必要に応じて変更
await expect(page.getByText('Success')).toBeVisible({ timeout: 10000 });

// ナビゲーションの待機
await page.goto('/slow-page', { timeout: 60000 });
```

### 明示的な待機（避けるべき）

```tsx
// ❌ 避けるべき: 固定時間の待機
await page.waitForTimeout(1000);

// ✅ 推奨: 条件ベースの待機
await expect(page.getByText('Loaded')).toBeVisible();
```

---

## テストデータの分離

### beforeEach / afterEach の使用

```tsx
test.describe('Todo CRUD operations', () => {
  test.beforeEach(async ({ page }) => {
    // 各テストの前にクリーンな状態を用意
    await page.context().clearCookies();
    // 必要に応じてテストデータを準備
  });

  test.afterEach(async ({ page }) => {
    // テスト後のクリーンアップ
  });

  test('should create a todo', async ({ page }) => {
    // テストコード
  });

  test('should update a todo', async ({ page }) => {
    // テストコード
  });
});
```

---

## ベストプラクティス

### 1. クリティカルパスに集中

すべての画面をテストするのではなく、重要なユーザーフローを優先:

```tsx
// ✅ 良い例: クリティカルなフロー
test('user can complete checkout process', async ({ page }) => {
  await page.goto('/products');
  await page.getByRole('button', { name: 'Add to Cart' }).first().click();
  await page.getByRole('link', { name: 'Cart' }).click();
  await page.getByRole('button', { name: 'Checkout' }).click();
  await expect(page).toHaveURL('/checkout');
});

// ❌ 悪い例: すべてのボタンの色をテスト
test('all buttons have correct color', async ({ page }) => {
  // 細かすぎるテスト
});
```

### 2. 適切な待機

`page.waitForTimeout()`は避け、条件ベースの待機を使用:

```tsx
// ❌ 悪い例
await page.click('button');
await page.waitForTimeout(1000);
await expect(page.getByText('Success')).toBeVisible();

// ✅ 良い例
await page.click('button');
await expect(page.getByText('Success')).toBeVisible();
```

### 3. 信頼性の高いロケーター

IDやクラス名ではなく、ロールやラベルで要素を取得:

```tsx
// ❌ 悪い例
page.locator('#submit-btn');
page.locator('.form-input');

// ✅ 良い例
page.getByRole('button', { name: 'Submit' });
page.getByLabel('Email');
```

### 4. テストの独立性

各テストは独立して実行可能に:

```tsx
// ❌ 悪い例: テスト間で状態を共有
let userId: string;

test('create user', async ({ page }) => {
  // ユーザー作成
  userId = '123'; // 次のテストで使用
});

test('delete user', async ({ page }) => {
  // 前のテストに依存
  await page.goto(`/users/${userId}`);
});

// ✅ 良い例: 各テストで独立した状態
test('delete user', async ({ page }) => {
  // テスト内でユーザーを作成
  const userId = await createTestUser();
  await page.goto(`/users/${userId}`);
  // テスト後にクリーンアップ
});
```

### 5. 適切なスキップ

認証が必要なテストは`test.skip`で明示的にスキップ:

```tsx
test.skip('should access protected page', async ({ page }) => {
  // 認証機能実装後に有効化
});
```

### 6. デバッグしやすく

UIモードやデバッグモードを活用:

```bash
# UIモードでテストを実行
npm run test:e2e:ui

# デバッグモードで実行
npm run test:e2e:debug
```

### 7. 複数ブラウザでテスト

Chromium、Firefox、WebKitでクロスブラウザテスト:

```tsx
// playwright.config.tsで設定済み
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
]
```

---

## チェックリスト

- [ ] クリティカルなユーザーフローを特定
- [ ] ホームページのテストを作成
- [ ] 認証フローのテストを作成
- [ ] 主要機能のE2Eテストを作成
- [ ] ヘルパー関数を作成（認証など）
- [ ] 認証が必要なテストは適切にスキップ
- [ ] 複数ブラウザでテスト実行を確認
- [ ] ロールベースのロケーターを使用
- [ ] 適切な待機処理を実装

---

## まとめ

E2Eテスト実装のポイント:

1. **Playwright**: ブラウザベースのE2Eテスト（Chromium、Firefox、WebKit）
2. **クリティカルパス**: 重要なユーザーフローに集中
3. **信頼性の高いロケーター**: ロールやラベルで要素を取得
4. **適切な待機**: 条件ベースの自動待機を活用
5. **テストの独立性**: 各テストは独立して実行可能に
6. **デバッグしやすく**: UIモードやデバッグモードを活用

これらのパターンに従うことで、信頼性が高く保守しやすいE2Eテストを実装できます。

---

[← テスト戦略に戻る](./testing.md)