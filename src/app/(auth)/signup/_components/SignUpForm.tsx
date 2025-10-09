"use client";

import Link from "next/link";

import { useForm } from "react-hook-form";

import { Button } from "@/common/components/ui/Button";
import { Input } from "@/common/components/ui/Input";
import { Label } from "@/common/components/ui/Label";
import { Text } from "@/common/components/ui/Text";
import { useSignUp } from "@/common/lib/auth/hooks";
import {
  validateEmail,
  AUTH_VALIDATION,
} from "@/common/lib/auth/validation";
import { createUser } from "@/model/user/actions";

interface SignUpFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export function SignUpForm() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignUpFormData>();
  const { signUp, isLoading, error, success } = useSignUp(createUser);

  const password = watch("password");

  const onSubmit = async (data: SignUpFormData) => {
    try {
      await signUp(data.email, data.password);
    } catch {
      // エラーはhookで管理されている
    }
  };

  const displayError =
    errors.email?.message ||
    errors.password?.message ||
    errors.confirmPassword?.message ||
    error;

  if (success) {
    return (
      <div className="rounded-md bg-background p-4">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-green-800">
              サインアップが完了しました
            </h3>
            <div className="mt-2 text-sm text-green-700">
              <p>
                確認メールを送信しました。メール内のリンクをクリックしてアカウントを有効化してください。
              </p>
            </div>
            <div className="mt-4">
              <Link
                href="/signin"
                className="text-sm font-medium text-green-800 hover:text-green-700"
              >
                サインインページへ →
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
      {displayError && (
        <div className="rounded-md bg-background p-4">
          <Text size="sm" color="danger">{displayError}</Text>
        </div>
      )}

      <div className="space-y-4 rounded-md shadow-sm">
        <div>
          <Label htmlFor="email">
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
            className="mt-1"
            placeholder="email@example.com"
          />
        </div>
        <div>
          <Label htmlFor="password">
            パスワード
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register("password", {
              required: "パスワードを入力してください",
              minLength: {
                value: AUTH_VALIDATION.PASSWORD_MIN_LENGTH,
                message: `パスワードは${AUTH_VALIDATION.PASSWORD_MIN_LENGTH}文字以上で入力してください`,
              },
            })}
            className="mt-1"
            placeholder="6文字以上"
          />
        </div>
        <div>
          <Label htmlFor="confirmPassword">
            パスワード（確認）
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword", {
              required: "パスワード（確認）を入力してください",
              validate: (value) =>
                value === password || "パスワードが一致しません",
            })}
            className="mt-1"
            placeholder="パスワードを再入力"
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
          {isLoading ? "登録中..." : "サインアップ"}
        </Button>
      </div>

      <div className="text-center text-sm">
        <Text as="span" size="sm" color="muted">既にアカウントをお持ちの方は </Text>
        <Link href="/signin" className="font-medium text-blue-600 hover:text-blue-500">
          サインイン
        </Link>
      </div>
    </form>
  );
}