import { db } from "@/common/lib/db";
import { usersTable } from "@/common/lib/db/schema";

import type { NewUser, User } from "../type";

/**
 * 新しいユーザーを作成する
 * @param newUser - 新規ユーザー情報
 * @returns 作成されたユーザー情報
 */
export async function createUser(newUser: NewUser): Promise<User> {
  const [user] = await db
    .insert(usersTable)
    .values(newUser)
    .returning();

  return user;
}
