"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/common/lib/supabase/server";

import { createUser as createUserQuery } from "../../query/createUser";

/**
 * 新規ユーザーを登録するServer Action（Supabase Auth + DB登録）
 * @param email - メールアドレス
 * @param password - パスワード
 * @param name - ユーザー名（オプション）
 * @returns サインアップ結果
 */
export async function createUser(email: string, password: string, name?: string) {
  const supabase = await createClient();

  // Supabase Authでユーザー作成
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`,
    },
  });

  if (authError) {
    throw new Error(authError.message);
  }

  if (!authData.user) {
    throw new Error("ユーザーの作成に失敗しました");
  }

  // DBにユーザー情報を保存（Supabase AuthのUUIDをidとして使用）
  try {
    if (!authData.user.email) {
      throw new Error("ユーザーの作成に失敗しました");
    }

    const dbUser = await createUserQuery({
      id: authData.user.id, // Supabase AuthのUUIDをそのまま使用
      email: authData.user.email,
      name: name || null,
    });

    revalidatePath("/");

    return {
      success: true,
      user: dbUser,
    };
  } catch (dbError) {
    console.error("DB登録エラー:", dbError);
    throw new Error("ユーザー情報の保存に失敗しました");
  }
}
