import { mockUsers } from "../data";

import type { User } from "../../type";

/**
 * updateUserのモック実装
 * @param id - 更新するUserのID
 * @param updates - 更新する情報
 * @returns 更新されたUserを返すPromise
 * @throws 指定されたIDのUserが見つからない場合エラー
 */
export const mockUpdateUser = async (
  id: string,
  updates: { name?: string; email?: string }
): Promise<User> => {
  const user = mockUsers.find((u) => u.id === id);
  if (!user) {
    throw new Error(`User with id ${id} not found`);
  }
  return {
    ...user,
    ...updates,
  };
};
