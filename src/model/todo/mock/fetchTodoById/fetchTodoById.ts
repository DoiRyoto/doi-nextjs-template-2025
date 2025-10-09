import { mockTodos } from "../data";

import type { Todo } from "../../type";

/**
 * fetchTodoByIdのモック実装
 * @param id - 取得するTodoのID
 * @returns Todoまたは見つからない場合はundefinedを返すPromise
 */
export const mockFetchTodoById = async (id: string): Promise<Todo | undefined> => {
  return mockTodos.find((todo) => todo.id === id);
};
