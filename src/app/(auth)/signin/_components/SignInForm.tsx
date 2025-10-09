"use client";

import Link from "next/link";

import { useForm } from "react-hook-form";

import { Button } from "@/common/components/ui/Button";
import { Input } from "@/common/components/ui/Input";
import { Label } from "@/common/components/ui/Label";
import { Text } from "@/common/components/ui/Text";
import { useSignIn } from "@/common/lib/auth/hooks";
import {
  validateEmail,
  AUTH_VALIDATION,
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

      <div className="-space-y-px rounded-md shadow-sm">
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