import { mockUsers } from "../data";

import type { User } from "../../type";

/**
 * fetchUsersのモック実装
 * @returns Userの配列を返すPromise
 */
export const mockFetchUsers = async (): Promise<User[]> => {
  return mockUsers;
};
