# フォーム・バリデーション実装ルール

このドキュメントでは、フォーム実装とバリデーションのガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [React Hook Formの使用](#react-hook-formの使用)
- [バリデーションパターン](#バリデーションパターン)
- [エラーハンドリング](#エラーハンドリング)
- [カスタムフックの使用](#カスタムフックの使用)
- [実装例](#実装例)

---

## 基本原則

### 1. React Hook Form使用

プロジェクトではフォーム管理に**React Hook Form**を使用します。

### 2. バリデーション方法

- **クライアント側**: React Hook Formのバリデーション
- **サーバー側**: Zodスキーマによるバリデーション
- **共通**: バリデーション関数で再利用可能なロジック

### 3. エラー表示

- フィールド単位のエラー表示
- フォーム全体のエラー表示
- ユーザーフレンドリーなメッセージ

---

## React Hook Formの使用

### インストール

```bash
npm install react-hook-form
```

### 基本的な使用方法

```tsx
import { useForm } from "react-hook-form";

interface FormData {
  email: string;
  password: string;
}

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    // フォーム送信処理
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email", { required: "メールアドレスを入力してください" })} />
      {errors.email && <span>{errors.email.message}</span>}

      <input type="password" {...register("password", { required: "パスワードを入力してください" })} />
      {errors.password && <span>{errors.password.message}</span>}

      <button type="submit">ログイン</button>
    </form>
  );
}
```

### registerの使用

```tsx
<input
  {...register("fieldName", {
    required: "必須項目です",
    minLength: { value: 6, message: "6文字以上で入力してください" },
    maxLength: { value: 20, message: "20文字以内で入力してください" },
    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: "有効なメールアドレスを入力してください" },
    validate: (value) => validateCustom(value) || true,
  })}
/>
```

---

## バリデーションパターン

### 1. バリデーション定数

共通の定数を定義して再利用:

```tsx
// src/common/lib/auth/validation.ts
export const AUTH_VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

export const AUTH_ERROR_MESSAGES = {
  EMAIL_REQUIRED: 'メールアドレスを入力してください',
  EMAIL_INVALID: '有効なメールアドレスを入力してください',
  PASSWORD_REQUIRED: 'パスワードを入力してください',
  PASSWORD_TOO_SHORT: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
  PASSWORD_MISMATCH: 'パスワードが一致しません',
} as const;
```

### 2. バリデーション関数

再利用可能なバリデーション関数を作成:

```tsx
// src/common/lib/auth/validation.ts

/**
 * メールアドレスのバリデーション
 */
export function validateEmail(email: string): string | null {
  if (!email) {
    return AUTH_ERROR_MESSAGES.EMAIL_REQUIRED;
  }
  if (!AUTH_VALIDATION.EMAIL_REGEX.test(email)) {
    return AUTH_ERROR_MESSAGES.EMAIL_INVALID;
  }
  return null;
}

/**
 * パスワードのバリデーション
 */
export function validatePassword(password: string): string | null {
  if (!password) {
    return AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED;
  }
  if (password.length < AUTH_VALIDATION.PASSWORD_MIN_LENGTH) {
    return AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT;
  }
  return null;
}

/**
 * パスワード確認のバリデーション
 */
export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string
): string | null {
  const passwordError = validatePassword(password);
  if (passwordError) return passwordError;

  const confirmError = validatePassword(confirmPassword);
  if (confirmError) return confirmError;

  if (password !== confirmPassword) {
    return AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH;
  }

  return null;
}
```

### 3. React Hook Formでの使用

```tsx
import { validateEmail, validatePassword, AUTH_VALIDATION } from "@/common/lib/auth/validation";

export function SignInForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input
        {...register("email", {
          required: "メールアドレスを入力してください",
          validate: (value) => validateEmail(value) || true,
        })}
      />

      <input
        type="password"
        {...register("password", {
          required: "パスワードを入力してください",
          minLength: {
            value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
            message: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
          },
        })}
      />
    </form>
  );
}
```

---

## エラーハンドリング

### フィールド単位のエラー

```tsx
export function SignInForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Label htmlFor="email">メールアドレス</Label>
        <Input
          id="email"
          type="email"
          {...register("email", {
            required: "メールアドレスを入力してください",
          })}
        />
        {errors.email && (
          <Text size="sm" color="danger">{errors.email.message}</Text>
        )}
      </div>
    </form>
  );
}
```

### フォーム全体のエラー

```tsx
export function SignInForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const [serverError, setServerError] = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    try {
      await signIn(data.email, data.password);
    } catch (error) {
      setServerError("サインインに失敗しました");
    }
  };

  const displayError = errors.email?.message || errors.password?.message || serverError;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {displayError && (
        <div className="rounded-md bg-background p-4">
          <Text size="sm" color="danger">{displayError}</Text>
        </div>
      )}
      {/* フォームフィールド */}
    </form>
  );
}
```

---

## カスタムフックの使用

### フォームロジックの抽象化

認証やAPI呼び出しのロジックをカスタムフックに分離:

```tsx
// src/common/lib/auth/hooks/useSignIn.ts
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";

export function useSignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const signIn = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError("サインインに失敗しました");
        return;
      }

      router.push("/todos");
      router.refresh();
    } catch (err) {
      setError("予期しないエラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading, error };
}
```

### フォームコンポーネントでの使用

```tsx
import { useForm } from "react-hook-form";
import { useSignIn } from "@/common/lib/auth/hooks";

interface SignInFormData {
  email: string;
  password: string;
}

export function SignInForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<SignInFormData>();
  const { signIn, isLoading, error } = useSignIn();

  const onSubmit = async (data: SignInFormData) => {
    try {
      await signIn(data.email, data.password);
    } catch {
      // エラーはhookで管理されている
    }
  };

  const displayError = errors.email?.message || errors.password?.message || error;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {displayError && (
        <div className="rounded-md bg-background p-4">
          <Text size="sm" color="danger">{displayError}</Text>
        </div>
      )}

      <div>
        <Label htmlFor="email">メールアドレス</Label>
        <Input
          id="email"
          type="email"
          {...register("email", {
            required: "メールアドレスを入力してください",
            validate: (value) => validateEmail(value) || true,
          })}
        />
      </div>

      <div>
        <Label htmlFor="password">パスワード</Label>
        <Input
          id="password"
          type="password"
          {...register("password", {
            required: "パスワードを入力してください",
            minLength: {
              value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
              message: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
            },
          })}
        />
      </div>

      <Button type="submit" disabled={isLoading} variant="primary">
        {isLoading ? "サインイン中..." : "サインイン"}
      </Button>
    </form>
  );
}
```

---

## 実装例

### 完全なサインインフォーム

```tsx
// src/app/(auth)/signin/_components/SignInForm.tsx
"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";
import { useSignIn } from "@/common/lib/auth/hooks";
import {
  validateEmail,
  validatePassword,
  AUTH_VALIDATION,
} from "@/common/lib/auth/validation";
import { Button } from "@/common/components/ui/Button";
import { Input } from "@/common/components/ui/Input";
import { Label } from "@/common/components/ui/Label";
import { Text } from "@/common/components/ui/Text";

interface SignInFormData {
  email: string;
  password: string;
}

export function SignInForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>();
  const { signIn, isLoading, error } = useSignIn();

  const onSubmit = async (data: SignInFormData) => {
    try {
      await signIn(data.email, data.password);
    } catch {
      // エラーはhookで管理されている
    }
  };

  const displayError = errors.email?.message || errors.password?.message || error;

  return (
    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {displayError && (
        <div className="rounded-md bg-background p-4">
          <Text size="sm" color="danger">{displayError}</Text>
        </div>
      )}

      <div className="rounded-md shadow-sm -space-y-px">
        <div>
          <Label htmlFor="email" className="sr-only">
            メールアドレス
          </Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            {...register("email", {
              required: "メールアドレスを入力してください",
              validate: (value) => validateEmail(value) || true,
            })}
            className="rounded-none rounded-t-md"
            placeholder="メールアドレス"
          />
        </div>
        <div>
          <Label htmlFor="password" className="sr-only">
            パスワード
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password", {
              required: "パスワードを入力してください",
              minLength: {
                value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
                message: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
              },
            })}
            className="rounded-none rounded-b-md"
            placeholder="パスワード"
          />
        </div>
      </div>

      <div>
        <Button
          type="submit"
          disabled={isLoading}
          variant="primary"
          className="w-full"
        >
          {isLoading ? "サインイン中..." : "サインイン"}
        </Button>
      </div>

      <div className="text-center text-sm">
        <Text as="span" size="sm" color="muted">アカウントをお持ちでない方は </Text>
        <Link href="/signup" className="font-medium text-blue-600 hover:text-blue-500">
          サインアップ
        </Link>
      </div>
    </form>
  );
}
```

### パスワード確認付きフォーム

```tsx
interface SignUpFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export function SignUpForm() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<SignUpFormData>();
  const password = watch("password");

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Label htmlFor="email">メールアドレス</Label>
        <Input
          id="email"
          type="email"
          {...register("email", {
            required: "メールアドレスを入力してください",
            validate: (value) => validateEmail(value) || true,
          })}
        />
        {errors.email && <Text size="sm" color="danger">{errors.email.message}</Text>}
      </div>

      <div>
        <Label htmlFor="password">パスワード</Label>
        <Input
          id="password"
          type="password"
          {...register("password", {
            required: "パスワードを入力してください",
            minLength: {
              value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
              message: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
            },
          })}
        />
        {errors.password && <Text size="sm" color="danger">{errors.password.message}</Text>}
      </div>

      <div>
        <Label htmlFor="confirmPassword">パスワード（確認）</Label>
        <Input
          id="confirmPassword"
          type="password"
          {...register("confirmPassword", {
            required: "パスワード（確認）を入力してください",
            validate: (value) => value === password || "パスワードが一致しません",
          })}
        />
        {errors.confirmPassword && <Text size="sm" color="danger">{errors.confirmPassword.message}</Text>}
      </div>

      <Button type="submit" variant="primary">サインアップ</Button>
    </form>
  );
}
```

---

## ベストプラクティス

### 1. バリデーションルールの統一

- 定数ファイルで共通のルールを管理
- バリデーション関数で再利用
- エラーメッセージも定数で管理

### 2. エラーメッセージの表示

- フィールド直下にエラー表示
- フォーム上部に全体エラー表示
- ユーザーフレンドリーな日本語メッセージ

### 3. ローディング状態の管理

```tsx
<Button type="submit" disabled={isLoading}>
  {isLoading ? "送信中..." : "送信"}
</Button>
```

### 4. アクセシビリティ

```tsx
<Label htmlFor="email">メールアドレス</Label>
<Input
  id="email"
  type="email"
  autoComplete="email"
  aria-invalid={!!errors.email}
  aria-describedby={errors.email ? "email-error" : undefined}
/>
{errors.email && (
  <span id="email-error" role="alert">
    {errors.email.message}
  </span>
)}
```

### 5. フォーム送信の防止

```tsx
const onSubmit = async (data: FormData) => {
  if (isLoading) return;  // 多重送信防止
  // 送信処理
};
```

---

## まとめ

フォーム・バリデーション実装のポイント:

1. **React Hook Form**: フォーム管理を簡潔に
2. **バリデーション関数**: 再利用可能なロジック
3. **定数管理**: ルールとメッセージを一元管理
4. **カスタムフック**: ビジネスロジックを分離
5. **エラーハンドリング**: ユーザーフレンドリーな表示

これらのパターンに従うことで、堅牢で使いやすいフォームを実装できます。
