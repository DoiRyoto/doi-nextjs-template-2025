# ユニットテスト実装ガイド

このドキュメントでは、Vitest、Testing Library、Storybookを使ったユニットテストの実装方法を説明します。

## 目次

- [基本原則](#基本原則)
- [Vitestによるユニットテスト](#vitestによるユニットテスト)
- [Testing Libraryの使用](#testing-libraryの使用)
- [モックの実装](#モックの実装)
- [Storybookの使用](#storybookの使用)
- [実装例](#実装例)
- [ベストプラクティス](#ベストプラクティス)
- [チェックリスト](#チェックリスト)

---

## 基本原則

### テスト対象

- **Presenter層**: UIコンポーネントのテスト
- **UIコンポーネント**: Button、Input等の共通コンポーネント
- **ユーティリティ関数**: バリデーション、変換関数等

### テスト不要

- Container層（Server Component、データフェッチは統合テストで）
- Server Actions（統合テストで）

### ファイル配置

テストファイルはコンポーネントと同じディレクトリに配置:

```
src/model/todo/components/todo-form/presenter/
├── TodoFormPresenter.tsx
├── TodoFormPresenter.test.tsx     ← ユニットテストファイル
├── TodoFormPresenter.stories.tsx  ← Storybookファイル
└── index.ts
```

---

## Vitestによるユニットテスト

### 設定ファイル

```tsx
// vitest.config.ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import path from 'path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    exclude: ['**/*.stories.tsx', 'node_modules', 'dist', '.storybook'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/__tests__/', '**/*.config.*', '**/dist/**', '**/*.stories.tsx']
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '~': path.resolve(__dirname, './src')
    }
  }
});
```

### セットアップファイル

```tsx
// vitest.setup.ts
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// 各テスト後にクリーンアップ
afterEach(() => {
  cleanup();
});
```

### テストの実行

```bash
# すべてのテストを実行
npm run test

# ウォッチモード
npm run test:watch

# UIモード
npm run test:ui

# カバレッジ
npm run test -- --coverage
```

---

## Testing Libraryの使用

### 基本的なテスト

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders with text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("handles click event", async () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    await userEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### クエリの優先順位

Testing Libraryの推奨する優先順位:

1. **getByRole**: アクセシビリティを考慮（最優先）
2. **getByLabelText**: フォーム要素
3. **getByPlaceholderText**: プレースホルダー
4. **getByText**: テキストコンテンツ
5. **getByTestId**: 最終手段

```tsx
// ✅ 良い例
screen.getByRole("button", { name: /submit/i });
screen.getByLabelText("Email");

// ❌ 避けるべき例
screen.getByTestId("submit-button");
```

### ユーザーインタラクション

```tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

describe("TodoFormPresenter", () => {
  it("updates input value when user types", () => {
    render(<TodoFormPresenter userId="1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "New Todo" } });
    expect(input.value).toBe("New Todo");
  });

  it("submits form", async () => {
    render(<TodoFormPresenter userId="1" />);
    const input = screen.getByPlaceholderText("Add a new todo...");
    const form = input.closest("form")!;

    fireEvent.change(input, { target: { value: "New Todo" } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect((input as HTMLInputElement).value).toBe("");
    });
  });
});
```

### 非同期処理のテスト

```tsx
import { render, screen, waitFor } from "@testing-library/react";

describe("AsyncComponent", () => {
  it("renders data after loading", async () => {
    render(<AsyncComponent />);

    // ローディング表示を確認
    expect(screen.getByText("Loading...")).toBeInTheDocument();

    // データが表示されるまで待つ
    await waitFor(() => {
      expect(screen.getByText("Data loaded")).toBeInTheDocument();
    });
  });
});
```

---

## モックの実装

### Server Actionsのモック

```tsx
// src/model/todo/components/todo-form/presenter/TodoFormPresenter.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { TodoFormPresenter } from "./TodoFormPresenter";

// Server Actionsをモック
vi.mock("../../../actions", () => ({
  createTodo: vi.fn(),
}));

describe("TodoFormPresenter", () => {
  it("renders input field and submit button", () => {
    render(<TodoFormPresenter userId="1" />);
    expect(screen.getByPlaceholderText("Add a new todo...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });
});
```

### モックデータの作成

ドメインごとにモックデータを用意:

```
src/model/todo/mock/
├── data/
│   ├── todos.ts         # モックデータ
│   └── index.ts
├── fetchTodos/
│   ├── fetchTodos.ts    # モック関数
│   └── index.ts
└── index.ts
```

#### モックデータ

```tsx
// src/model/todo/mock/data/todos.ts
import type { Todo } from "../../type";

export const mockTodos: Todo[] = [
  {
    id: "1",
    userId: "user-1",
    title: "Buy groceries",
    completed: false,
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01"),
  },
  {
    id: "2",
    userId: "user-1",
    title: "Walk the dog",
    completed: true,
    createdAt: new Date("2025-01-02"),
    updatedAt: new Date("2025-01-02"),
  },
];
```

#### モック関数

```tsx
// src/model/todo/mock/fetchTodos/fetchTodos.ts
import type { Todo } from "../../type";
import { mockTodos } from "../data";

/**
 * fetchTodosのモック実装
 * @param userId - Todoを取得するユーザーのID
 * @returns Todoの配列を返すPromise
 */
export const mockFetchTodos = async (userId: string): Promise<Todo[]> => {
  return mockTodos.filter((todo) => todo.userId === userId);
};
```

#### Export

```tsx
// src/model/todo/mock/index.ts
export { mockTodos } from "./data";
export { mockFetchTodos } from "./fetchTodos";
export { mockFetchTodoById } from "./fetchTodoById";
export { mockCreateTodo } from "./createTodo";
export { mockToggleTodo } from "./toggleTodo";
export { mockUpdateTodoTitle } from "./updateTodoTitle";
export { mockDeleteTodo } from "./deleteTodo";
```

---

## Storybookの使用

### 設定

```tsx
// .storybook/main.ts
import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  stories: [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  addons: [
    "@chromatic-com/storybook",
    "@storybook/addon-docs",
    "@storybook/addon-onboarding",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest"
  ],
  framework: {
    name: "@storybook/nextjs-vite",
    options: {}
  },
  staticDirs: ["..\\public"]
};

export default config;
```

### ストーリーの作成

```tsx
// src/common/components/ui/Button/Button.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "tertiary", "danger", "text"],
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: "Button",
    variant: "primary",
  },
};

export const Secondary: Story = {
  args: {
    children: "Button",
    variant: "secondary",
  },
};

export const Danger: Story = {
  args: {
    children: "Button",
    variant: "danger",
  },
};

export const Disabled: Story = {
  args: {
    children: "Button",
    disabled: true,
  },
};
```

### インタラクティブなストーリー

```tsx
// src/model/todo/components/todo-form/presenter/TodoFormPresenter.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import { TodoFormPresenter } from "./TodoFormPresenter";

const meta = {
  title: "Todo/TodoFormPresenter",
  component: TodoFormPresenter,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TodoFormPresenter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    userId: "user-1",
  },
};

export const WithInitialValue: Story = {
  args: {
    userId: "user-1",
  },
  render: (args) => {
    return <TodoFormPresenter {...args} />;
  },
};
```

### Storybookの実行

```bash
# 開発サーバー起動
npm run storybook

# ビルド
npm run build-storybook
```

---

## 実装例

### Buttonコンポーネントのテスト

```tsx
// src/common/components/ui/Button/Button.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders with children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument();
  });

  it("applies variant styles", () => {
    render(<Button variant="danger">Delete</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("bg-danger");
  });

  it("handles click events", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Click me</Button>);

    await user.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("is disabled when disabled prop is true", () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
  });

  it("renders as child element with asChild prop", () => {
    render(
      <Button asChild>
        <a href="/about">About</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: /about/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/about");
  });
});
```

### TodoFormPresenterのテスト

```tsx
// src/model/todo/components/todo-form/presenter/TodoFormPresenter.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { TodoFormPresenter } from "./TodoFormPresenter";

// Server Actionsをモック
vi.mock("../../../actions", () => ({
  createTodo: vi.fn(),
}));

describe("TodoFormPresenter", () => {
  it("renders input field and submit button", () => {
    render(<TodoFormPresenter userId="user-1" />);
    expect(screen.getByPlaceholderText("Add a new todo...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add/i })).toBeInTheDocument();
  });

  it("updates input value when user types", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "New Todo" } });
    expect(input.value).toBe("New Todo");
  });

  it("clears input after form submission", async () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.change(input, { target: { value: "New Todo" } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(input.value).toBe("");
    });
  });

  it("does not submit when input is empty", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.submit(form);

    // Inputが空のまま（エラーなし）
    expect(input.value).toBe("");
  });

  it("does not submit when input contains only whitespace", () => {
    render(<TodoFormPresenter userId="user-1" />);
    const input = screen.getByPlaceholderText("Add a new todo...") as HTMLInputElement;
    const form = input.closest("form")!;

    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.submit(form);

    // バリデーションが機能してsubmitされない
    expect(input.value).toBe("   ");
  });
});
```

---

## ベストプラクティス

### 1. AAA パターン

テストはArrange-Act-Assertパターンで記述:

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

### 2. テストの独立性

各テストは独立して実行可能であるべき:

```tsx
// ❌ 悪い例: テスト間で状態を共有
let sharedState = "";

it("test 1", () => {
  sharedState = "value";
  expect(sharedState).toBe("value");
});

it("test 2", () => {
  // test 1に依存している
  expect(sharedState).toBe("value");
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

### 3. わかりやすいテスト名

```tsx
// ✅ 良い例
it("clears input after form submission")
it("does not submit when input is empty")
it("shows error when password is too short")

// ❌ 悪い例
it("works correctly")
it("test 1")
```

### 4. 適切なアサーション

```tsx
// ✅ 具体的なアサーション
expect(button).toHaveClass("bg-primary");
expect(input.value).toBe("New Todo");

// ❌ 曖昧なアサーション（避ける）
expect(button).toBeTruthy();
```

---

## チェックリスト

- [ ] Presenterコンポーネントにテストファイルを作成
- [ ] レンダリングテストを実装
- [ ] ユーザーインタラクションをテスト
- [ ] エッジケースをカバー
- [ ] Server Actionsをモック
- [ ] Storybookストーリーを作成
- [ ] アクセシビリティを考慮したクエリを使用
- [ ] テストが独立して実行可能

---

## まとめ

ユニットテスト実装のポイント:

1. **Vitest**: 高速なテストフレームワーク
2. **Testing Library**: アクセシビリティを考慮したテスト
3. **モック**: Server Actionsや外部依存を適切にモック
4. **Storybook**: UIコンポーネントのドキュメントとビジュアルテスト
5. **ベストプラクティス**: AAA パターン、独立性、明確な命名

これらのパターンに従うことで、信頼性が高く保守しやすいテストを実装できます。

---

[← テスト戦略に戻る](./testing.md)