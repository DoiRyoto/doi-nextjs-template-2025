import type { Todo } from "../../type";

/**
 * テスト・開発用のモックTodoデータ
 */
export const mockTodos: Todo[] = [
  {
    id: "660e8400-e29b-41d4-a716-446655440001",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Learn Next.js",
    completed: true,
    createdAt: new Date("2025-01-01T10:00:00Z"),
    updatedAt: new Date("2025-01-01T10:00:00Z"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440002",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Build a Todo app",
    completed: false,
    createdAt: new Date("2025-01-02T10:00:00Z"),
    updatedAt: new Date("2025-01-02T10:00:00Z"),
  },
  {
    id: "660e8400-e29b-41d4-a716-446655440003",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    title: "Deploy to production",
    completed: false,
    createdAt: new Date("2025-01-03T10:00:00Z"),
    updatedAt: new Date("2025-01-03T10:00:00Z"),
  },
];
