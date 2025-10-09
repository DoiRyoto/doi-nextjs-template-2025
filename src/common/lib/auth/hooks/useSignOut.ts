"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { createClient } from "../../supabase/client";

interface UseSignOutReturn {
  signOut: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

/**
 * サインアウト処理を行うカスタムフック
 */
export function useSignOut(): UseSignOutReturn {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOut = async () => {
    setIsLoading(true);
    setError(null);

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