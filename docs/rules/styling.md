# スタイリング実装ルール

このドキュメントでは、Tailwind CSSを使ったスタイリングのガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [Tailwind CSS v4](#tailwind-css-v4)
- [カラーシステム](#カラーシステム)
- [CSS変数の使い方](#css変数の使い方)
- [レスポンシブデザイン](#レスポンシブデザイン)
- [ベストプラクティス](#ベストプラクティス)

---

## 基本原則

### 1. Tailwind CSS優先

- ユーティリティファーストのアプローチ
- カスタムCSSは最小限に
- コンポーネント間でスタイルを再利用

### 2. デザイントークン

- CSS変数でカラーシステムを定義
- セマンティックな命名（primary, secondary, danger）
- 一貫性のあるデザイン

### 3. アクセシビリティ

- 適切なコントラスト比
- フォーカス表示
- レスポンシブデザイン

---

## Tailwind CSS v4

このプロジェクトはTailwind CSS v4を使用しています。

### 設定

```css
/* src/app/globals.css */
@import "tailwindcss";
```

### @themeディレクティブ

Tailwind CSS v4では`@theme`ディレクティブでカスタムトークンを定義:

```css
@theme {
  /* Semantic Colors */
  --color-primary: var(--color-blue);
  --color-primary-hover: var(--color-blue-deep);

  --color-secondary: var(--color-gray);
  --color-secondary-hover: var(--color-gray-deep);

  /* Typography */
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);

  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
}
```

**重要**: `@theme`で定義できるのは、`:root`で定義されたCSS変数を参照する値のみです。`:root`に存在しない値を直接指定することはできません。

---

## カラーシステム

### CSS変数の定義

```css
/* src/app/globals.css */
:root {
  /* メインカラー */
  --color-red-light: #fca5a5;
  --color-red: #ef4444;
  --color-red-deep: #b91c1c;

  --color-blue-light: #93c5fd;
  --color-blue: #3b82f6;
  --color-blue-deep: #1d4ed8;

  --color-yellow-light: #fde047;
  --color-yellow: #eab308;
  --color-yellow-deep: #a16207;

  --color-green-light: #86efac;
  --color-green: #22c55e;
  --color-green-deep: #15803d;

  --color-purple-light: #d8b4fe;
  --color-purple: #a855f7;
  --color-purple-deep: #7e22ce;

  --color-orange-light: #fdba74;
  --color-orange: #f97316;
  --color-orange-deep: #c2410c;

  --color-pink-light: #f9a8d4;
  --color-pink: #ec4899;
  --color-pink-deep: #be185d;

  /* ニュートラル */
  --color-white: #ffffff;
  --color-black: #000000;
  --color-black-5: rgba(0, 0, 0, 0.05);
  --color-black-50: rgba(0, 0, 0, 0.5);

  --color-gray-light: #d1d5db;
  --color-gray: #6b7280;
  --color-gray-deep: #374151;
}

@theme {
  /* Semantic Colors */
  --color-primary: var(--color-blue);
  --color-primary-hover: var(--color-blue-deep);

  --color-secondary: var(--color-gray);
  --color-secondary-hover: var(--color-gray-deep);

  --color-danger: var(--color-red);
  --color-danger-hover: var(--color-red-deep);

  --color-disabled: var(--color-gray-light);
  --color-disabled-text: var(--color-gray);

  /* Text Colors */
  --color-text-black: var(--color-black);
  --color-text-primary: var(--color-blue);
  --color-text-gray-deep: var(--color-gray-deep);
  --color-text-danger: var(--color-red);
  --color-text-gray: var(--color-gray);
  --color-text-link: var(--color-blue);
  --color-text-disabled: var(--color-gray-light);
  --color-text-white: var(--color-white);

  /* Background Colors */
  --color-background: var(--color-white);
}
```

### セマンティックカラーの使用

意味のある名前でカラーを使用:

```tsx
// 良い例: セマンティックカラー
<Button className="bg-primary text-white">Submit</Button>
<Button className="bg-danger text-white">Delete</Button>

// 悪い例: 直接カラー指定
<Button className="bg-blue-500 text-white">Submit</Button>
<Button className="bg-red-500 text-white">Delete</Button>
```

### カラーの使い分け

プロジェクトに応じてセマンティックカラーを定義し、用途に合わせて使い分けます。

**例:**

| 用途 | セマンティック名 | クラス例 |
|------|------------------|----------|
| 主要アクション | Primary | `bg-primary`, `text-primary` |
| 二次アクション | Secondary | `bg-secondary`, `text-secondary` |
| 危険な操作 | Danger/Error | `bg-danger`, `text-danger` |
| 成功状態 | Success | `bg-success`, `text-success` |
| 警告 | Warning | `bg-warning`, `text-warning` |
| 情報 | Info | `bg-info`, `text-info` |
| 無効状態 | Disabled | `bg-disabled`, `text-disabled` |
| テキスト（強調） | 任意 | `text-gray-deep`, `text-foreground` |
| テキスト（控えめ） | Muted | `text-gray`, `text-muted` |

---

## CSS変数の使い方

### 直接使用

```css
.my-component {
  background-color: var(--color-primary);
  color: var(--color-white);
}
```

### Tailwind CSSで使用

```tsx
<div className="bg-primary text-white">
  Content
</div>
```

### カスタムプロパティの追加

新しいセマンティックカラーを追加する場合は、必ず`:root`で定義されたカラー変数を参照してください:

```css
@theme {
  --color-success: var(--color-green);
  --color-warning: var(--color-yellow);
  --color-info: var(--color-blue);
}
```

**注意**: `:root`に存在しない値を`@theme`で直接指定することはできません。新しい色を追加する場合は、まず`:root`に基本カラーを定義してから、`@theme`でそれを参照してください。

---

## レスポンシブデザイン

### ブレークポイント

Tailwind CSSのデフォルトブレークポイント:

| Prefix | Minimum Width |
|--------|---------------|
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |
| `2xl` | 1536px |

### レスポンシブクラス

```tsx
<div className="w-full md:w-1/2 lg:w-1/3">
  {/*
    モバイル: 全幅
    タブレット: 50%
    デスクトップ: 33%
  */}
</div>

<Text size="sm" className="md:text-base lg:text-lg">
  Responsive Text
</Text>
```

### モバイルファースト

デフォルトはモバイル向けで、大きい画面に向けてオーバーライド:

```tsx
// 良い例: モバイルファースト
<div className="flex-col md:flex-row">
  {/* モバイル: 縦並び、タブレット以上: 横並び */}
</div>

// 悪い例: デスクトップファースト（避ける）
<div className="flex-row max-md:flex-col">
  {/* 混乱しやすい */}
</div>
```

---

## ベストプラクティス

### 1. ユーティリティクラスの優先順位

Tailwind CSSのユーティリティクラスを優先的に使用:

```tsx
// 良い例
<div className="flex items-center justify-between p-4 mb-6 bg-white rounded-lg shadow">
  Content
</div>

// 悪い例: 不要なカスタムCSS
<div className="custom-container">
  Content
</div>
```

### 2. クラスの順序

一貫した順序でクラスを記述（推奨順序）:

1. レイアウト（display, position）
2. サイズ（width, height）
3. スペーシング（margin, padding）
4. タイポグラフィ（font-size, font-weight）
5. カラー（background, text）
6. ボーダー（border, rounded）
7. エフェクト（shadow, opacity）

```tsx
<div className="flex items-center w-full p-4 text-sm font-medium text-white bg-primary rounded-lg shadow-md">
  Content
</div>
```

### 3. 長いクラス名の改行

クラス名が長くなる場合は、適切に改行:

```tsx
<div className="
  flex items-center justify-between
  w-full max-w-4xl
  p-4 mb-6
  text-sm font-medium
  bg-white
  border border-gray-300 rounded-lg
  shadow-md hover:shadow-lg
  transition-shadow duration-200
">
  Content
</div>
```

### 4. 条件付きスタイル

tailwind-variantsを使用して条件付きスタイルを管理:

```tsx
import { tv } from "tailwind-variants";

const cardVariants = tv({
  base: "rounded-lg p-4",
  variants: {
    active: {
      true: "border-2 border-primary bg-blue-50",
      false: "border border-gray-200 bg-white",
    },
    disabled: {
      true: "opacity-50 cursor-not-allowed",
      false: "",
    },
  },
});

<div className={cardVariants({ active: isActive, disabled: isDisabled })}>
  Card Content
</div>
```

### 5. tailwind-variantsの使用

コンポーネントのバリアント管理には`tailwind-variants`を使用:

```tsx
// src/common/components/ui/Button/variants.ts
import { tv } from "tailwind-variants";

export const buttonVariants = tv({
  base: "inline-flex cursor-pointer items-center justify-center rounded px-4 py-2 font-medium transition-colors",
  variants: {
    variant: {
      primary: "bg-primary text-text-white hover:bg-primary-hover",
      secondary: "border border-secondary bg-white text-text-gray-deep hover:bg-secondary-hover",
      danger: "bg-danger text-text-white hover:bg-danger-hover",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
});
```

```tsx
// src/common/components/ui/Button/Button.tsx
import { buttonVariants } from "./variants";

interface ButtonProps {
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button className={buttonVariants({ variant, className })} {...props} />
  );
}
```

---

## タイポグラフィ

### フォントサイズ

```css
@theme {
  --font-size-xs: 0.75rem;    /* 12px */
  --font-size-sm: 0.875rem;   /* 14px */
  --font-size-base: 1rem;     /* 16px */
  --font-size-lg: 1.125rem;   /* 18px */
  --font-size-xl: 1.25rem;    /* 20px */
  --font-size-2xl: 1.5rem;    /* 24px */
}
```

### フォントウェイト

```css
@theme {
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```

### Textコンポーネントの使用

```tsx
import { Text } from "@/common/components/ui/Text";

<Text as="h1" size="2xl" weight="bold">
  見出し
</Text>

<Text size="base" weight="normal" color="default">
  本文テキスト
</Text>

<Text size="sm" color="muted">
  補足テキスト
</Text>
```

#### Textコンポーネントのcolorオプション

| color値 | 説明 | CSS変数 |
|---------|------|---------|
| `default` | デフォルトテキスト（濃いグレー） | `text-text-gray-deep` |
| `muted` | 控えめなテキスト（グレー） | `text-text-gray` |
| `primary` | プライマリカラー | `text-text-primary` |
| `danger` | エラー・警告 | `text-text-danger` |
| `white` | 白色テキスト | `text-text-white` |

---

## スペーシング

### 一貫したスペーシング

プロジェクト全体で一貫したスペーシングを使用:

```tsx
// 推奨: 4の倍数を基本
<div className="p-4">     {/* 16px */}
<div className="mb-6">    {/* 24px */}
<div className="mt-8">    {/* 32px */}
<div className="gap-2">   {/* 8px */}
```

### よく使うスペーシング

| クラス | サイズ | 用途 |
|--------|--------|------|
| `gap-2` | 8px | アイコンとテキストの間 |
| `p-4` | 16px | カードの内側余白 |
| `mb-6` | 24px | セクション間の余白 |
| `mt-8` | 32px | 大きなセクション間の余白 |

---

## ダークモード（将来対応）

Tailwind CSSのダークモードに対応可能:

```tsx
<div className="bg-white dark:bg-gray-800 text-black dark:text-white">
  Content
</div>
```

---

## チェックリスト

スタイリング実装のチェックリスト:

- [ ] Tailwind CSS v4の`@theme`ディレクティブを使用
- [ ] `:root`で基本カラーパレットを定義
- [ ] `@theme`でセマンティックカラーを定義（`:root`の変数のみ参照）
- [ ] 新しい色を追加する際は、`:root`→`@theme`の順に定義
- [ ] tailwind-variantsでコンポーネントのバリアントを管理
- [ ] Textコンポーネントのcolorには実装済みの値のみ使用（default, muted, primary, danger, white）
- [ ] セマンティックカラーを使用（直接カラー値を避ける）
- [ ] レスポンシブデザインをモバイルファーストで実装
- [ ] 一貫したスペーシング（4の倍数を基本）
- [ ] アクセシビリティを考慮（コントラスト比、フォーカス表示）
- [ ] 長いクラス名は適切に改行
- [ ] カスタムCSSは最小限に抑える

---

## まとめ

スタイリング実装のポイント:

1. **Tailwind CSS v4**: ユーティリティファーストのアプローチと`@theme`ディレクティブ
2. **カラーシステム**: `:root`で基本パレット定義、`@theme`でセマンティックカラー定義
3. **tailwind-variants**: コンポーネントのバリアント管理に使用
4. **レスポンシブ**: モバイルファーストのデザイン
5. **一貫性**: 統一されたスペーシングとタイポグラフィ
6. **保守性**: コンポーネント化と再利用

これらのパターンに従うことで、一貫性があり保守しやすいスタイリングを実装できます。
