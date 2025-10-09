import { mockTodos } from "../data";

import type { Todo } from "../../type";

/**
 * toggleTodoのモック実装
 * @param id - 切り替えるTodoのID
 * @param completed - 新しい完了状態
 * @returns 更新されたTodoを返すPromise
 * @throws 指定されたIDのTodoが見つからない場合エラー
 */
export const mockToggleTodo = async (id: string, completed: boolean): Promise<Todo> => {
  const todo = mockTodos.find((t) => t.id === id);
  if (!todo) {
    throw new Error(`Todo with id ${id} not found`);
  }
  return {
    ...todo,
    completed,
    updatedAt: new Date(),
  };
};
