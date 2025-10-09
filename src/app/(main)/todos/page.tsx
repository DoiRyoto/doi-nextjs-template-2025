import { Text } from "@/common/components/ui/Text";
import { TodoFormContainer } from "@/model/todo/components/todo-form/container";
import { TodoListContainer } from "@/model/todo/components/todo-list/container";

export default async function TodosPage() {
  return (
    <div className="mx-auto max-w-2xl p-8">
      <Text as="h1" size="2xl" weight="bold" className="mb-8">My Todos</Text>
      <TodoFormContainer />
      <TodoListContainer />
    </div>
  );
}