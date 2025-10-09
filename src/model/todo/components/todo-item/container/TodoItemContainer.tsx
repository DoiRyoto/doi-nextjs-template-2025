import { fetchTodoById } from "../../../actions";
import { TodoItemPresenter } from "../presenter";

/**
 * TodoItemContainerコンポーネントのProps
 */
interface TodoItemContainerProps {
  /** 表示するTodoのID */
  id: number;
}

/**
 * TodoItemのコンテナ層（Server Component）
 * データフェッチを行い、UIはPresenterに委譲
 */
export async function TodoItemContainer({ id }: TodoItemContainerProps) {
  const todo = await fetchTodoById(id);
  return <TodoItemPresenter todo={todo} />;
}
