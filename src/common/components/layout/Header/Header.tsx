import Link from "next/link";

import { Text } from "@/common/components/ui/Text";
import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

import { UserMenu } from "./components";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link href="/" className="hover:opacity-80">
          <Text size="xl" weight="bold">Logo</Text>
        </Link>

        <nav className="flex items-center gap-4">
          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/signin"
                className="rounded-md px-4 py-2 hover:bg-background"
              >
                <Text size="sm" weight="medium" color="muted">
                  サインイン
                </Text>
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-background px-4 py-2 hover:bg-background"
              >
                <Text size="sm" weight="medium" color="white">
                  サインアップ
                </Text>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}