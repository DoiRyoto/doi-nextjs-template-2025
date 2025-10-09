import { SignUpForm } from "./SignUpForm";

import type { Meta, StoryObj } from "@storybook/react";

const meta: Meta<typeof SignUpForm> = {
  title: "Auth/SignUpForm",
  component: SignUpForm,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SignUpForm>;

export const Default: Story = {};

export const PasswordMismatch: Story = {
  play: async ({ canvasElement }) => {
    const canvas = canvasElement;
    const emailInput = canvas.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInputs = canvas.querySelectorAll('input[type="password"]');
    const submitButton = canvas.querySelector('button[type="submit"]') as HTMLButtonElement;

    if (emailInput && passwordInputs.length === 2 && submitButton) {
      emailInput.value = "test@example.com";
      (passwordInputs[0] as HTMLInputElement).value = "password123";
      (passwordInputs[1] as HTMLInputElement).value = "password456";
      submitButton.click();
    }
  },
};

export const ShortPassword: Story = {
  play: async ({ canvasElement }) => {
    const canvas = canvasElement;
    const emailInput = canvas.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInputs = canvas.querySelectorAll('input[type="password"]');
    const submitButton = canvas.querySelector('button[type="submit"]') as HTMLButtonElement;

    if (emailInput && passwordInputs.length === 2 && submitButton) {
      emailInput.value = "test@example.com";
      (passwordInputs[0] as HTMLInputElement).value = "12345";
      (passwordInputs[1] as HTMLInputElement).value = "12345";
      submitButton.click();
    }
  },
};

export const Success: Story = {
  play: async ({ canvasElement }) => {
    const canvas = canvasElement;
    const emailInput = canvas.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInputs = canvas.querySelectorAll('input[type="password"]');
    const submitButton = canvas.querySelector('button[type="submit"]') as HTMLButtonElement;

    if (emailInput && passwordInputs.length === 2 && submitButton) {
      emailInput.value = "newuser@example.com";
      (passwordInputs[0] as HTMLInputElement).value = "password123";
      (passwordInputs[1] as HTMLInputElement).value = "password123";
      submitButton.click();
    }
  },
};