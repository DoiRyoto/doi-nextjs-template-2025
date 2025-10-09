import { Text } from "./Text";

import type { Meta, StoryObj } from "@storybook/react";

const meta = {
  title: "UI/Text",
  component: Text,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl", "2xl"],
    },
    weight: {
      control: "select",
      options: ["normal", "medium", "semibold", "bold"],
    },
    color: {
      control: "select",
      options: ["default", "muted", "primary", "danger", "white"],
    },
    align: {
      control: "select",
      options: ["left", "center", "right"],
    },
    as: {
      control: "select",
      options: ["p", "span", "div", "label"],
    },
    asChild: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "This is a text component",
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="space-y-2">
      <Text size="xs">Extra Small Text</Text>
      <Text size="sm">Small Text</Text>
      <Text size="md">Medium Text (Default)</Text>
      <Text size="lg">Large Text</Text>
      <Text size="xl">Extra Large Text</Text>
      <Text size="2xl">2X Large Text</Text>
    </div>
  ),
};

export const Weights: Story = {
  render: () => (
    <div className="space-y-2">
      <Text weight="normal">Normal Weight</Text>
      <Text weight="medium">Medium Weight</Text>
      <Text weight="semibold">Semibold Weight</Text>
      <Text weight="bold">Bold Weight</Text>
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div className="space-y-2">
      <Text color="default">Default Color</Text>
      <Text color="muted">Muted Color</Text>
      <Text color="primary">Primary Color</Text>
      <Text color="danger">Danger Color</Text>
      <div className="rounded bg-gray-800 p-4">
        <Text color="white">White Color</Text>
      </div>
    </div>
  ),
};

export const Alignments: Story = {
  render: () => (
    <div className="w-80 space-y-2">
      <Text align="left">Left Aligned Text</Text>
      <Text align="center">Center Aligned Text</Text>
      <Text align="right">Right Aligned Text</Text>
    </div>
  ),
};

export const AsSpan: Story = {
  args: {
    as: "span",
    children: "This is a span element",
  },
};

export const AsDiv: Story = {
  args: {
    as: "div",
    children: "This is a div element",
  },
};

export const AsChild: Story = {
  render: () => (
    <Text asChild size="lg" weight="bold" color="primary">
      <a href="#">Link as Text</a>
    </Text>
  ),
};

export const Combination: Story = {
  render: () => (
    <div className="space-y-4">
      <Text size="2xl" weight="bold" color="default">
        Large Bold Heading
      </Text>
      <Text size="lg" weight="semibold" color="primary">
        Section Title
      </Text>
      <Text size="md" weight="normal" color="default">
        This is a regular paragraph with normal weight and default color.
      </Text>
      <Text size="sm" weight="medium" color="muted">
        Small muted text for supplementary information.
      </Text>
      <Text size="xs" weight="normal" color="danger">
        Error message in extra small text
      </Text>
    </div>
  ),
};

export const Paragraph: Story = {
  render: () => (
    <div className="max-w-2xl space-y-4">
      <Text size="2xl" weight="bold">
        The Importance of Typography
      </Text>
      <Text size="md">
        Typography is the art and technique of arranging type to make written
        language legible, readable, and appealing when displayed. The
        arrangement of type involves selecting typefaces, point sizes, line
        lengths, line-spacing, and letter-spacing.
      </Text>
      <Text size="md" color="muted">
        Good typography enhances the user experience by improving readability
        and establishing visual hierarchy.
      </Text>
    </div>
  ),
};
