import type { User } from "../../type";

/**
 * モックユーザーデータ
 */
export const mockUsers: User[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    name: "田中太郎",
    email: "tanaka@example.com",
    createdAt: new Date("2024-01-01T00:00:00Z"),
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    name: "鈴木花子",
    email: "suzuki@example.com",
    createdAt: new Date("2024-01-02T00:00:00Z"),
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440003",
    name: "佐藤次郎",
    email: "sato@example.com",
    createdAt: new Date("2024-01-03T00:00:00Z"),
  },
];
