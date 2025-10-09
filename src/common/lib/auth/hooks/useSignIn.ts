"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { createClient } from "../../supabase/client";
import { AUTH_ERROR_MESSAGES } from "../validation";

interface UseSignInReturn {
  signIn: (email: string, password: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

/**
 * サインイン処理を行うカスタムフック
 */
export function useSignIn(): UseSignInReturn {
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

      // router.refreshの前にpushすることで、認証状態が更新される
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : AUTH_ERROR_MESSAGES.SIGN_IN_FAILED
      );
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return { signIn, isLoading, error };
}