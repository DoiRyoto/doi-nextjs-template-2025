import { Text } from "@/common/components/ui/Text";

import { SignUpForm } from "./_components/SignUpForm";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div>
          <Text as="h2" size="2xl" weight="bold" align="center" className="mt-6">
            サインアップ
          </Text>
        </div>
        <SignUpForm />
      </div>
    </div>
  );
}