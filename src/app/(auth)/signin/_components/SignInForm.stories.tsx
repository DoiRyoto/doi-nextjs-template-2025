import { SignInForm } from "./SignInForm";

import type { Meta, StoryObj } from "@storybook/react";

const meta: Meta<typeof SignInForm> = {
  title: "Auth/SignInForm",
  component: SignInForm,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SignInForm>;

export const Default: Story = {};

export const WithError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = canvasElement;
    const emailInput = canvas.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInput = canvas.querySelector('input[type="password"]') as HTMLInputElement;
    const submitButton = canvas.querySelector('button[type="submit"]') as HTMLButtonElement;

    if (emailInput && passwordInput && submitButton) {
      emailInput.value = "invalid@example.com";
      passwordInput.value = "wrongpassword";
      submitButton.click();
    }
  },
};

export const Loading: Story = {
  play: async ({ canvasElement }) => {
    const canvas = canvasElement;
    const emailInput = canvas.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInput = canvas.querySelector('input[type="password"]') as HTMLInputElement;
    const submitButton = canvas.querySelector('button[type="submit"]') as HTMLButtonElement;

    if (emailInput && passwordInput && submitButton) {
      emailInput.value = "test@example.com";
      passwordInput.value = "password123";
      submitButton.click();
    }
  },
};