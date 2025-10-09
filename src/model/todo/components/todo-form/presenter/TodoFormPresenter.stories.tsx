import { TodoFormPresenter } from "./TodoFormPresenter";

import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "Todo/TodoFormPresenter",
  component: TodoFormPresenter,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof TodoFormPresenter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    userId: "user-1",
  },
};

export const WithInitialValue: Story = {
  args: {
    userId: "user-1",
  },
  render: (args) => {
    // Note: 初期値を持つストーリーはReactの状態管理が必要なため、
    // 実際には内部状態で管理されます
    return <TodoFormPresenter {...args} />;
  },
};
