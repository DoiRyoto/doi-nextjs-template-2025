import { Label } from "../Label";

import { Input } from "./Input";

import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "UI/Input",
  component: Input,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "error"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Enter text...",
  },
};

export const Small: Story = {
  args: {
    size: "sm",
    placeholder: "Small input",
  },
};

export const Medium: Story = {
  args: {
    size: "md",
    placeholder: "Medium input",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
    placeholder: "Large input",
  },
};

export const Error: Story = {
  args: {
    variant: "error",
    placeholder: "Error state",
    defaultValue: "Invalid input",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: "Disabled input",
  },
};

export const WithLabel: Story = {
  args: {
    id: "email",
    type: "email",
    placeholder: "email@example.com",
  },
  render: (args) => (
    <div className="w-80 space-y-2">
      <Label htmlFor="email">Email Address</Label>
      <Input {...args} />
    </div>
  ),
};

export const WithErrorAndLabel: Story = {
  args: {
    id: "password",
    type: "password",
    variant: "error",
    defaultValue: "123",
  },
  render: (args) => (
    <div className="w-80 space-y-2">
      <Label htmlFor="password" required>
        Password
      </Label>
      <Input {...args} />
      <p className="text-sm text-danger">Password must be at least 6 characters</p>
    </div>
  ),
};

export const Types: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="text">Text</Label>
        <Input id="text" type="text" placeholder="Text input" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="email@example.com" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" placeholder="••••••" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="number">Number</Label>
        <Input id="number" type="number" placeholder="123" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input id="date" type="date" />
      </div>
    </div>
  ),
};
