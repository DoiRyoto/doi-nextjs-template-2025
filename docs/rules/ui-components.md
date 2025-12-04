# UIコンポーネント実装ルール

このドキュメントでは、共通UIコンポーネント（Button、Input、Textなど）の実装ガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [実装パターン](#実装パターン)
- [Radix UI Slotの使用](#radix-ui-slotの使用)
- [tailwind-variantsの使用](#tailwind-variantsの使用)
- [forwardRefの使用](#forwardrefの使用)
- [ディレクトリ構造](#ディレクトリ構造)
- [実装例](#実装例)

---

## 基本原則

### 1. 配置場所

共通UIコンポーネントは`src/common/components/ui/`に配置:

```
src/common/components/ui/
├── Button/
├── Input/
├── Label/
├── Text/
└── ...
```

### 2. コンポーネントの責務

- **再利用可能**: プロジェクト全体で使用できる汎用コンポーネント
- **スタイル管理**: tailwind-variantsでバリアント管理
- **アクセシビリティ**: 適切なHTML属性とARIA属性
- **型安全**: TypeScriptで完全に型付け

### 3. 実装必須要素

すべてのUIコンポーネントに以下を実装:

- ✓ コンポーネント本体（`{ComponentName}.tsx`）
- ✓ バリアント定義（`variants.ts`）
- ✓ テスト（`{ComponentName}.test.tsx`）
- ✓ Storybook（`{ComponentName}.stories.tsx`）
- ✓ Export（`index.ts`）

---

## 実装パターン

### 標準的な実装フロー

1. **variants.ts**: スタイルバリアントを定義
2. **{ComponentName}.tsx**: コンポーネント本体を実装
3. **{ComponentName}.test.tsx**: テストを作成
4. **{ComponentName}.stories.tsx**: Storybookストーリーを作成
5. **index.ts**: エクスポート

---

## Radix UI Slotの使用

### Slotとは

Radix UIの`Slot`コンポーネントを使用すると、レンダリングする要素を柔軟に変更できます。

### 使用例

```tsx
import { Slot } from "@radix-ui/react-slot";

interface ButtonProps {
  asChild?: boolean;
  children: React.ReactNode;
}

export function Button({ asChild = false, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp {...props}>{children}</Comp>;
}
```

### asChildの使用

`asChild`プロパティで子要素に全てのpropsを渡す:

```tsx
// 通常の使用
<Button onClick={handleClick}>Click me</Button>
// → <button onClick={handleClick}>Click me</button>

// asChild使用
<Button asChild>
  <Link href="/about">About</Link>
</Button>
// → <Link href="/about" className="button-styles">About</Link>
```

---

## tailwind-variantsの使用

### tailwind-variantsとは

複数のバリアント（variant）を簡潔に管理できるライブラリ。

### インストール

```bash
npm install tailwind-variants
```

### 基本的な使用方法

```tsx
import { tv } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex items-center justify-center rounded px-4 py-2",
  variants: {
    variant: {
      primary: "bg-primary text-white hover:bg-primary-hover",
      secondary: "bg-white text-gray-deep border hover:bg-black-5",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});
```

### variantsの構造

```tsx
export const componentVariants = tv({
  // 基本スタイル（全バリアントで共通）
  base: "基本クラス名",

  // バリアント定義
  variants: {
    // バリアント名: { バリアント値: "クラス名" }
    variant: {
      primary: "クラス名",
      secondary: "クラス名",
    },
    size: {
      sm: "クラス名",
      md: "クラス名",
      lg: "クラス名",
    },
  },

  // デフォルト値
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
});
```

### コンポーネントでの使用

```tsx
import { buttonVariants } from "./variants";
import { VariantProps } from "tailwind-variants";

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  // 追加のprops
}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <button
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
```

---

## forwardRefの使用

### forwardRefとは

親コンポーネントから子コンポーネントのDOM要素への参照（ref）を渡すためのReact API。

### 使用方法

```tsx
import { forwardRef, ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={buttonVariants({ variant, className })}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
```

### 注意点

- `displayName`を設定してデバッグを容易にする
- ジェネリック型で要素型とProps型を指定

---

## ディレクトリ構造

### 標準構造

```
src/common/components/ui/{ComponentName}/
├── {ComponentName}.tsx           # コンポーネント本体
├── variants.ts                   # スタイルバリアント
├── {ComponentName}.test.tsx      # テスト
├── {ComponentName}.stories.tsx   # Storybook
└── index.ts                      # Export
```

### 各ファイルの役割

| ファイル                      | 役割                   | 必須 |
| ----------------------------- | ---------------------- | ---- |
| `{ComponentName}.tsx`         | コンポーネント本体     | ✓    |
| `variants.ts`                 | スタイルバリアント定義 | ✓    |
| `{ComponentName}.test.tsx`    | ユニットテスト         | ✓    |
| `{ComponentName}.stories.tsx` | Storybook              | ✓    |
| `index.ts`                    | Export                 | ✓    |

---

## 実装例

### 例1: Buttonコンポーネント

#### 1. variants.ts

```tsx
// src/common/components/ui/Button/variants.ts（実際の実装）
import { tv } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex cursor-pointer items-center justify-center rounded px-4 py-2 font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-text",
  variants: {
    variant: {
      primary:
        "bg-primary text-text-white hover:bg-primary-hover focus-visible:ring-primary",
      secondary:
        "border border-secondary bg-white text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
      tertiary:
        "bg-transparent text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
      danger:
        "bg-danger text-text-white hover:bg-danger-hover focus-visible:ring-danger",
      text: "bg-transparent text-text-gray-deep hover:bg-secondary-hover focus-visible:ring-secondary",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});
```

**注意:**

- カラークラスは`text-text-white`, `text-text-gray-deep`のように`text-text-*`プレフィックスを使用
- これはTailwind CSS v4のセマンティックカラー命名規則に従っています

#### 2. Button.tsx

```tsx
// src/common/components/ui/Button/Button.tsx（実際の実装）
import { type ButtonHTMLAttributes, forwardRef } from "react";

import { Slot } from "@radix-ui/react-slot";
import { type VariantProps } from "tailwind-variants";

import { buttonVariants } from "./variants";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        ref={ref}
        className={buttonVariants({ variant, className })}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
```

**実装ファイル:** `src/common/components/ui/Button/Button.tsx`

#### 3. index.ts

```tsx
// src/common/components/ui/Button/index.ts
export { Button } from "./Button";
export { buttonVariants } from "./variants";
```

### 例2: Textコンポーネント

#### 1. variants.ts

```tsx
// src/common/components/ui/Text/variants.ts
import { tv } from "tailwind-variants";

export const textVariants = tv({
  base: "",
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg",
      xl: "text-xl",
      "2xl": "text-2xl",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    color: {
      default: "text-gray-deep",
      muted: "text-gray",
      primary: "text-primary",
      danger: "text-danger",
      white: "text-white",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "md",
    weight: "normal",
    color: "default",
    align: "left",
  },
});
```

#### 2. Text.tsx

```tsx
// src/common/components/ui/Text/Text.tsx
import { HTMLAttributes, forwardRef, ElementType } from "react";
import { Slot } from "@radix-ui/react-slot";
import { textVariants } from "./variants";
import { VariantProps } from "tailwind-variants";

interface TextProps
  extends Omit<HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof textVariants> {
  as?: ElementType;
  asChild?: boolean;
}

export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      size,
      weight,
      color,
      align,
      className,
      as: Component = "p",
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : Component;

    return (
      <Comp
        ref={ref}
        className={textVariants({ size, weight, color, align, className })}
        {...props}
      />
    );
  }
);

Text.displayName = "Text";
```

**特徴:**

- `as`プロップで要素タイプを変更可能（`p`, `span`, `h1`など）
- `color`をHTMLAttributes から除外（競合回避）

#### 3. 使用例

```tsx
// 段落として
<Text>これは段落です</Text>

// 見出しとして
<Text as="h1" size="2xl" weight="bold">見出し</Text>

// スパンとして
<Text as="span" color="primary">プライマリカラーのテキスト</Text>

// リンクとして
<Text asChild>
  <Link href="/about">About</Link>
</Text>
```

### 例3: Inputコンポーネント

#### Input.tsx

```tsx
// src/common/components/ui/Input/Input.tsx
import { InputHTMLAttributes, forwardRef } from "react";
import { inputVariants } from "./variants";
import { VariantProps } from "tailwind-variants";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ variant, className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={inputVariants({ variant, className })}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
```

---

## UIコンポーネント作成チェックリスト

新しいUIコンポーネントを作成する際のチェックリスト:

### 設計

- [ ] コンポーネント名を決定（PascalCase）
- [ ] 必要なバリアントを定義
- [ ] Propsインターフェースを設計
- [ ] `asChild`が必要か判断

### 実装

- [ ] `variants.ts`を作成
  - [ ] `base`スタイルを定義
  - [ ] `variants`を定義
  - [ ] `defaultVariants`を設定
- [ ] コンポーネント本体を実装
  - [ ] `forwardRef`を使用
  - [ ] `Slot`を統合（必要な場合）
  - [ ] `displayName`を設定
  - [ ] `VariantProps`で型を拡張
- [ ] `index.ts`でエクスポート

### テスト・ドキュメント

- [ ] `{ComponentName}.test.tsx`を作成
  - [ ] レンダリングテスト
  - [ ] バリアントテスト
  - [ ] イベントハンドラテスト
- [ ] `{ComponentName}.stories.tsx`を作成
  - [ ] 基本ストーリー
  - [ ] 各バリアントのストーリー
  - [ ] インタラクティブなストーリー

### アクセシビリティ

- [ ] 適切なHTML要素を使用
- [ ] ARIA属性を追加（必要な場合）
- [ ] キーボード操作をサポート
- [ ] フォーカス管理を実装

---

## ベストプラクティス

### 1. バリアントの命名

- **意味のある名前**: `primary`, `secondary`, `danger`
- **サイズ**: `sm`, `md`, `lg`
- **状態**: `disabled`, `active`, `loading`

### 2. スタイルの管理

- `variants.ts`にすべてのスタイルを集約
- Tailwind CSSのユーティリティクラスを使用
- カスタムCSSは最小限に

### 3. 型安全性

```tsx
// VariantPropsで型を自動生成
interface ButtonProps extends VariantProps<typeof buttonVariants> {
  // 追加のprops
}
```

### 4. アクセシビリティ

```tsx
// 適切なHTML属性
<button type="button" aria-label="Close" disabled={isDisabled}>
  Close
</button>
```

### 5. パフォーマンス

- 不要な再レンダリングを避ける
- `React.memo`を使用（必要な場合）
- バリアント計算をメモ化（必要な場合）

---

## まとめ

UIコンポーネント実装のポイント:

1. **Radix UI Slot**: 柔軟な要素レンダリング
2. **tailwind-variants**: バリアント管理を簡潔に
3. **forwardRef**: ref転送でDOM操作を可能に
4. **型安全**: TypeScriptで完全に型付け
5. **テスト**: ユニットテストとStorybookで品質を担保

これらのパターンに従うことで、一貫性があり、保守しやすく、再利用可能なUIコンポーネントを構築できます。
