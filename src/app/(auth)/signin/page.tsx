import { Text } from "@/common/components/ui/Text";

import { SignInForm } from "./_components/SignInForm";

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <Text as="h2" size="2xl" weight="bold" align="center" className="mt-6">
          サインイン
        </Text>
        <SignInForm />
      </div>
    </div>
  );
}