import { z } from "zod";

import { type usersTable } from "@/common/lib/db/schema";

/**
 * Userの型定義
 */
export type User = typeof usersTable.$inferSelect;

/**
 * 新規Userの型定義（IDや自動生成フィールドを除く）
 */
export type NewUser = typeof usersTable.$inferInsert;

/**
 * APIレスポンス検証用のUserスキーマ
 */
export const userSchema = z.object({
  id: z.string().uuid(),
  name: z.string().nullable(),
  email: z.string().email(),
  createdAt: z.coerce.date(),
});

/**
 * APIレスポンス検証用のUser配列スキーマ
 */
export const usersSchema = z.array(userSchema);
