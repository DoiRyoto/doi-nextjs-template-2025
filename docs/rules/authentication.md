# 認証実装ルール

このドキュメントでは、Supabase Authを使った認証実装のガイドラインを説明します。

## 目次

- [基本原則](#基本原則)
- [Supabase Auth設定](#supabase-auth設定)
- [認証フロー](#認証フロー)
- [ユーザー情報の取得](#ユーザー情報の取得)
- [ルートガード](#ルートガード)
- [ミドルウェア](#ミドルウェア)
- [実装例](#実装例)

---

## 基本原則

### 1. Supabase Auth使用

プロジェクトでは**Supabase Auth**を認証システムとして使用します。

### 2. 認証チェックの場所

- **Server Component**: `getCurrentUser()`でユーザー取得
- **Middleware**: セッション更新と保護ルート管理
- **Container層**: ページ単位の認証チェック

### 3. セキュリティ

- 認証トークンはHTTPOnly Cookieで管理
- クライアント側で露出させない
- 適切なリダイレクト処理

---

## Supabase Auth設定

### 環境変数

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 設定ファイル

```tsx
// src/common/lib/auth/config.ts
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing Supabase environment variables");
  }

  return { url, anonKey };
}
```

### Supabaseクライアント（サーバー）

```tsx
// src/common/lib/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "../auth/config";

export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseConfig();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Componentからの呼び出しの場合は無視
        }
      },
    },
  });
}
```

### Supabaseクライアント（クライアント）

```tsx
// src/common/lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "../auth/config";

export function createClient() {
  const { url, anonKey } = getSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
```

---

## 認証フロー

### サインアップ

```tsx
// src/common/lib/auth/hooks/useSignUp.ts
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";

export function useSignUp() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signUp = async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) throw signUpError;

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "サインアップに失敗しました"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signUp, isLoading, error };
}
```

### サインイン

```tsx
// src/common/lib/auth/hooks/useSignIn.ts
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";

export function useSignIn() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = async (email: string, password: string) => {
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "サインインに失敗しました");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading, error };
}
```

### サインアウト

```tsx
// src/common/lib/auth/hooks/useSignOut.ts
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../supabase/client";

export function useSignOut() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOut = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error: signOutError } = await supabase.auth.signOut();

      if (signOutError) throw signOutError;

      router.push("/signin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "サインアウトに失敗しました"
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signOut, isLoading, error };
}
```

---

## ユーザー情報の取得

### getCurrentUser関数

```tsx
// src/common/lib/auth/getCurrentUser.ts
import { createClient } from "../supabase/server";

/**
 * 現在ログインしているユーザーを取得する
 * @returns 現在のユーザー、またはログインしていない場合はnull
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error("Error fetching user:", error);
    return null;
  }
  return user;
}
```

### Server Componentでの使用

```tsx
// src/model/todo/components/todo-form/container/TodoFormContainer.tsx
import { redirect } from "next/navigation";
import { TodoFormPresenter } from "../presenter";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

export async function TodoFormContainer() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  const userId = user.id;
  return <TodoFormPresenter userId={userId} />;
}
```

---

## ルートガード

### ページレベルでの認証チェック

```tsx
// src/app/(main)/todos/page.tsx
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { redirect } from "next/navigation";
import { TodoFormContainer, TodoListContainer } from "@/model/todo";

export default async function TodosPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1>My Todos</h1>
      <TodoFormContainer />
      <TodoListContainer />
    </div>
  );
}
```

### レイアウトレベルでの認証チェック

```tsx
// src/app/(main)/layout.tsx
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { redirect } from "next/navigation";
import { Header } from "@/common/components/layout/Header";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  return (
    <div>
      <Header />
      {children}
    </div>
  );
}
```

---

## ミドルウェア

### セッション更新

```tsx
// src/middleware.ts
import { type NextRequest } from "next/server";
import { updateSession } from "@/common/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

### updateSession実装

```tsx
// src/common/lib/supabase/middleware.ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "../auth/config";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, anonKey } = getSupabaseConfig();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // セッションリフレッシュ
  await supabase.auth.getUser();

  return supabaseResponse;
}
```

---

## バリデーション

### バリデーション定数と関数

```tsx
// src/common/lib/auth/validation.ts

/**
 * 認証関連のバリデーション定数
 */
export const AUTH_VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

/**
 * 認証エラーメッセージ
 */
export const AUTH_ERROR_MESSAGES = {
  EMAIL_REQUIRED: "メールアドレスを入力してください",
  EMAIL_INVALID: "有効なメールアドレスを入力してください",
  PASSWORD_REQUIRED: "パスワードを入力してください",
  PASSWORD_TOO_SHORT: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
  PASSWORD_MISMATCH: "パスワードが一致しません",
} as const;

/**
 * メールアドレスのバリデーション
 * @param email - バリデーション対象のメールアドレス
 * @returns エラーメッセージ、またはnull（バリデーション成功時）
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
 * @param password - バリデーション対象のパスワード
 * @returns エラーメッセージ、またはnull（バリデーション成功時）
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
 * @param password - パスワード
 * @param confirmPassword - 確認用パスワード
 * @returns エラーメッセージ、またはnull（バリデーション成功時）
 */
export function validatePasswordConfirmation(
  password: string,
  confirmPassword: string
): string | null {
  if (password !== confirmPassword) {
    return AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH;
  }

  return null;
}
```

### react-hook-formとの統合

```tsx
// src/app/(auth)/signin/_components/SignInForm.tsx（抜粋）
"use client";

import { useForm } from "react-hook-form";
import { useSignIn } from "@/common/lib/auth/hooks";
import {
  validateEmail,
  validatePassword,
  AUTH_VALIDATION,
  AUTH_ERROR_MESSAGES,
} from "@/common/lib/auth/validation";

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
      // エラーはuseSignInフック内で管理される
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input
        {...register("email", {
          required: AUTH_ERROR_MESSAGES.EMAIL_REQUIRED,
          validate: (value) => validateEmail(value) || true,
        })}
        placeholder="email@example.com"
        error={errors.email?.message}
      />

      <Input
        type="password"
        {...register("password", {
          required: AUTH_ERROR_MESSAGES.PASSWORD_REQUIRED,
          minLength: {
            value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
            message: AUTH_ERROR_MESSAGES.PASSWORD_TOO_SHORT,
          },
        })}
        placeholder="パスワード"
        error={errors.password?.message}
      />

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "サインイン中..." : "サインイン"}
      </Button>

      {error && <Text color="danger">{error}</Text>}
    </form>
  );
}
```

**実装ファイル:**

- `src/common/lib/auth/validation.ts` - バリデーション関数と定数
- `src/app/(auth)/signin/_components/SignInForm.tsx` - サインインフォーム
- `src/app/(auth)/signup/_components/SignUpForm.tsx` - サインアップフォーム

---

## 実装例

### UserMenuコンポーネント

```tsx
// src/common/components/layout/Header/components/UserMenu/UserMenu.tsx
"use client";

import { useSignOut } from "@/common/lib/auth/hooks";
import { Button } from "@/common/components/ui/Button";
import { Text } from "@/common/components/ui/Text";
import type { User } from "@supabase/supabase-js";

interface UserMenuProps {
  user: User;
}

export function UserMenu({ user }: UserMenuProps) {
  const { signOut, isLoading } = useSignOut();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Text size="sm" color="muted">
        {user.email}
      </Text>
      <Button onClick={handleSignOut} disabled={isLoading} variant="secondary">
        {isLoading ? "サインアウト中..." : "サインアウト"}
      </Button>
    </div>
  );
}
```

### Headerコンポーネント

```tsx
// src/common/components/layout/Header/Header.tsx
import Link from "next/link";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";
import { UserMenu } from "./components";
import { Text } from "@/common/components/ui/Text";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="hover:opacity-80">
          <Text size="xl" weight="bold">
            Logo
          </Text>
        </Link>

        <nav className="flex items-center gap-4">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/signin"
                className="hover:bg-background rounded-md px-4 py-2"
              >
                <Text size="sm" weight="medium" color="muted">
                  サインイン
                </Text>
              </Link>
              <Link
                href="/signup"
                className="bg-background hover:bg-background rounded-md px-4 py-2"
              >
                <Text size="sm" weight="medium" color="white">
                  サインアップ
                </Text>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
```

---

## ベストプラクティス

### 1. 認証チェックの階層

```
Middleware (全ルート)
    ↓
Layout (セクションごと)
    ↓
Page (ページごと)
    ↓
Container (コンポーネントごと)
```

### 2. エラーハンドリング

```tsx
try {
  await signIn(email, password);
} catch (error) {
  if (error instanceof Error) {
    setError(error.message);
  } else {
    setError("予期しないエラーが発生しました");
  }
}
```

### 3. ローディング状態

```tsx
<Button onClick={handleSignOut} disabled={isLoading}>
  {isLoading ? "サインアウト中..." : "サインアウト"}
</Button>
```

### 4. リダイレクト処理

```tsx
// サインイン後
router.push("/");
router.refresh(); // サーバーコンポーネントを再取得

// サインアウト後
router.push("/signin");
router.refresh();
```

### 5. セキュリティ

- 環境変数を使用して秘密情報を保護
- HTTPOnly Cookieでトークン管理
- クライアント側でトークンを露出させない
- ミドルウェアでセッション更新

---

## チェックリスト

認証実装のチェックリスト:

- [ ] Supabase環境変数を設定
- [ ] サーバー/クライアントのSupabaseクライアントを実装
- [ ] getCurrentUser関数を実装
- [ ] ミドルウェアでセッション更新
- [ ] 認証フック（useSignIn, useSignUp, useSignOut）を実装
- [ ] 保護ルートで認証チェック
- [ ] 未認証時のリダイレクト処理
- [ ] ローディング状態の管理
- [ ] エラーハンドリング

---

## まとめ

認証実装のポイント:

1. **Supabase Auth**: セキュアな認証システム
2. **getCurrentUser**: Server Componentでユーザー取得
3. **カスタムフック**: クライアント側の認証処理
4. **ミドルウェア**: セッション更新と保護
5. **ルートガード**: 適切な認証チェックとリダイレクト

これらのパターンに従うことで、セキュアで使いやすい認証システムを実装できます。
