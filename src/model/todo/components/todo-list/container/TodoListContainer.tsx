import { redirect } from "next/navigation";

import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

import { fetchTodos } from "../../../actions";
import { TodoListPresenter } from "../presenter";

/**
 * TodoListのコンテナ層（Server Component）
 * データフェッチを行い、UIはPresenterに委譲
 */
export async function TodoListContainer() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  const userId = user.id;
  const todos = await fetchTodos(userId);
  return <TodoListPresenter todos={todos} />;
}
