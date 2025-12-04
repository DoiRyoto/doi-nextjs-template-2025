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

---

## カラーシステム

### CSS変数の定義（実際の実装）

```css
/* src/app/globals.css */
@import "tailwindcss";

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

  /* Text Colors (重要: text-text-* プレフィックスを使用) */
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

  /* Typography */
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);

  --font-size-xs: 0.75rem; /* 12px */
  --font-size-sm: 0.875rem; /* 14px */
  --font-size-base: 1rem; /* 16px */
  --font-size-lg: 1.125rem; /* 18px */
  --font-size-xl: 1.25rem; /* 20px */
  --font-size-2xl: 1.5rem; /* 24px */

  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
}
```

**重要な注意点:**

- テキストカラーは`--color-text-*`として定義されます
- Tailwindで使用する際は`text-text-white`, `text-text-gray-deep`のようになります
- この命名規則はTailwind CSS v4のセマンティックカラー体系に従っています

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

| 用途               | セマンティック名 | クラス例                            |
| ------------------ | ---------------- | ----------------------------------- |
| 主要アクション     | Primary          | `bg-primary`, `text-primary`        |
| 二次アクション     | Secondary        | `bg-secondary`, `text-secondary`    |
| 危険な操作         | Danger/Error     | `bg-danger`, `text-danger`          |
| 成功状態           | Success          | `bg-success`, `text-success`        |
| 警告               | Warning          | `bg-warning`, `text-warning`        |
| 情報               | Info             | `bg-info`, `text-info`              |
| 無効状態           | Disabled         | `bg-disabled`, `text-disabled`      |
| テキスト（強調）   | 任意             | `text-gray-deep`, `text-foreground` |
| テキスト（控えめ） | Muted            | `text-gray`, `text-muted`           |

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
<div className="bg-primary text-white">Content</div>
```

### カスタムプロパティの追加

```css
@theme {
  --color-success: var(--color-green);
  --color-warning: var(--color-yellow);
  --color-info: var(--color-blue);
}
```

---

## レスポンシブデザイン

### ブレークポイント

Tailwind CSSのデフォルトブレークポイント:

| Prefix | Minimum Width |
| ------ | ------------- |
| `sm`   | 640px         |
| `md`   | 768px         |
| `lg`   | 1024px        |
| `xl`   | 1280px        |
| `2xl`  | 1536px        |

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
<div className="bg-primary flex w-full items-center rounded-lg p-4 text-sm font-medium text-white shadow-md">
  Content
</div>
```

### 3. 長いクラス名の改行

クラス名が長くなる場合は、適切に改行:

```tsx
<div className="mb-6 flex w-full max-w-4xl items-center justify-between rounded-lg border border-gray-300 bg-white p-4 text-sm font-medium shadow-md transition-shadow duration-200 hover:shadow-lg">
  Content
</div>
```

### 4. 条件付きクラス

```tsx
import { cn } from "@/lib/utils";

<Button
  className={cn(
    "base-classes",
    isActive && "active-classes",
    isDisabled && "disabled-classes"
  )}
>
  Button
</Button>;
```

### 5. 共通パターンの抽象化

頻繁に使用するスタイルパターンはコンポーネント化:

```tsx
// 良い例: コンポーネント化
<Card>Content</Card>

// 悪い例: 毎回同じクラスを記述
<div className="p-6 bg-white border border-gray-200 rounded-lg shadow">
  Content
</div>
```

### 6. tailwind-mergeの使用

クラスの競合を解決するために`tailwind-merge`を使用:

```tsx
import { cn } from "tailwind-merge";

function Component({ className }: { className?: string }) {
  return <div className={cn("bg-white p-4", className)}>Content</div>;
}

// 使用例
<Component className="bg-blue-500 p-8" />;
// 結果: "p-8 bg-blue-500" (p-4とbg-whiteは上書きされる)
```

---

## タイポグラフィ

### フォントサイズ

```css
@theme {
  --font-size-xs: 0.75rem; /* 12px */
  --font-size-sm: 0.875rem; /* 14px */
  --font-size-base: 1rem; /* 16px */
  --font-size-lg: 1.125rem; /* 18px */
  --font-size-xl: 1.25rem; /* 20px */
  --font-size-2xl: 1.5rem; /* 24px */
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

<Text size="base" weight="normal" color="gray">
  本文テキスト
</Text>

<Text size="sm" color="muted">
  補足テキスト
</Text>
```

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

| クラス  | サイズ | 用途                     |
| ------- | ------ | ------------------------ |
| `gap-2` | 8px    | アイコンとテキストの間   |
| `p-4`   | 16px   | カードの内側余白         |
| `mb-6`  | 24px   | セクション間の余白       |
| `mt-8`  | 32px   | 大きなセクション間の余白 |

---

## ダークモード（将来対応）

Tailwind CSSのダークモードに対応可能:

```tsx
<div className="bg-white text-black dark:bg-gray-800 dark:text-white">
  Content
</div>
```

---

## チェックリスト

スタイリング実装のチェックリスト:

- [ ] Tailwind CSSユーティリティクラスを使用
- [ ] セマンティックカラーを使用
- [ ] レスポンシブデザインを実装
- [ ] 一貫したスペーシング
- [ ] アクセシビリティを考慮
- [ ] 長いクラス名は改行
- [ ] 共通パターンはコンポーネント化
- [ ] カスタムCSSは最小限

---

## まとめ

スタイリング実装のポイント:

1. **Tailwind CSS**: ユーティリティファーストのアプローチ
2. **カラーシステム**: CSS変数とセマンティックカラー
3. **レスポンシブ**: モバイルファーストのデザイン
4. **一貫性**: 統一されたスペーシングとタイポグラフィ
5. **保守性**: コンポーネント化と再利用

これらのパターンに従うことで、一貫性があり保守しやすいスタイリングを実装できます。
