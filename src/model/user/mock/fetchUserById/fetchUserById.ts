import { mockUsers } from "../data";

import type { User } from "../../type";

/**
 * fetchUserByIdのモック実装
 * @param id - 取得するUserのID
 * @returns Userまたは見つからない場合はundefinedを返すPromise
 */
export const mockFetchUserById = async (id: string): Promise<User | undefined> => {
  return mockUsers.find((user) => user.id === id);
};
