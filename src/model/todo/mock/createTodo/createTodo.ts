import type { Todo } from "../../type";

/**
 * createTodoのモック実装
 * @param userId - Todoを作成するユーザーのID
 * @param title - 新しいTodoのタイトル
 * @returns 作成されたTodoを返すPromise
 */
export const mockCreateTodo = async (userId: string, title: string): Promise<Todo> => {
  return {
    id: crypto.randomUUID(),
    userId,
    title,
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
};
