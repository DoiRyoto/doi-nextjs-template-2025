"use client";

import { useState } from "react";

import { AUTH_ERROR_MESSAGES } from "../validation";

interface UseSignUpReturn {
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  success: boolean;
}

/**
 * サインアップ処理を行うカスタムフック
 * Server Actionを使用してサーバー側で処理
 */
export function useSignUp(
  createUserAction: (email: string, password: string, name?: string) => Promise<unknown>
): UseSignUpReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const signUp = async (email: string, password: string, name?: string) => {
    setError(null);
    setIsLoading(true);

    try {
      await createUserAction(email, password, name);
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : AUTH_ERROR_MESSAGES.SIGN_UP_FAILED
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signUp, isLoading, error, success };
}