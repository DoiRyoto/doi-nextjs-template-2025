import { eq } from "drizzle-orm";

import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

import type { User } from "../type";

/**
 * メールアドレスでユーザーを取得する
 * @param email - メールアドレス
 * @returns ユーザー情報または undefined
 */
export async function getUserByEmail(email: string): Promise<User | undefined> {
  const users = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  return users[0];
}
