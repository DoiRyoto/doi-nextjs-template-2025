import { Label } from "./Label";

import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "UI/Label",
  component: Label,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    required: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Label",
  },
};

export const Small: Story = {
  args: {
    size: "sm",
    children: "Small Label",
  },
};

export const Medium: Story = {
  args: {
    size: "md",
    children: "Medium Label",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
    children: "Large Label",
  },
};

export const Required: Story = {
  args: {
    required: true,
    children: "Required Label",
  },
};

export const WithHtmlFor: Story = {
  args: {
    htmlFor: "email",
    children: "Email Address",
  },
  render: (args) => (
    <div className="space-y-2">
      <Label {...args} />
      <input
        id="email"
        type="email"
        className="block w-full rounded-md border border-gray-300 px-3 py-2"
      />
    </div>
  ),
};
