import { TodoItemPresenter } from "./TodoItemPresenter";

import type { Todo } from "../../../type";
import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Todo/TodoItemPresenter",
  component: TodoItemPresenter,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TodoItemPresenter>;

export default meta;
type Story = StoryObj<typeof meta>;

const baseTodo: Todo = {
  id: "660e8400-e29b-41d4-a716-446655440001",
  userId: "550e8400-e29b-41d4-a716-446655440001",
  title: "Complete the project",
  completed: false,
  createdAt: new Date("2025-01-01T10:00:00Z"),
  updatedAt: new Date("2025-01-01T10:00:00Z"),
};

export const Default: Story = {
  args: {
    todo: baseTodo,
  },
};

export const Completed: Story = {
  args: {
    todo: {
      ...baseTodo,
      completed: true,
    },
  },
};

export const LongTitle: Story = {
  args: {
    todo: {
      ...baseTodo,
      title: "This is a very long todo title that should demonstrate how the component handles long text content",
    },
  },
};

export const CompletedLongTitle: Story = {
  args: {
    todo: {
      ...baseTodo,
      title: "This is a very long todo title that should demonstrate how the component handles long text content",
      completed: true,
    },
  },
};
