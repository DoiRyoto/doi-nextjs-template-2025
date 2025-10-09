"use client";

import { useState } from "react";

import Image from "next/image";
import Link from "next/link";

import { type User } from "@supabase/supabase-js";

import { Button } from "@/common/components/ui/Button";
import { Text } from "@/common/components/ui/Text";
import { useSignOut } from "@/common/lib/auth/hooks";

interface UserMenuProps {
  user: User;
}

export function UserMenu({ user }: UserMenuProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { signOut, isLoading } = useSignOut();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      // エラーはhookで管理されている
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-background transition-colors hover:bg-background"
        aria-label="User menu"
      >
        {user.user_metadata?.avatar_url ? (
          <Image
            src={user.user_metadata.avatar_url}
            alt="User avatar"
            className="h-10 w-10 rounded-full"
          />
        ) : (
          <Text as="span" weight="semibold" color="default">
            {user.email?.[0].toUpperCase()}
          </Text>
        )}
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 z-20 mt-2 w-48 rounded-md border bg-background py-1 shadow-lg">
            <Link
              href={`/users/${user.id}`}
              className="block px-4 py-2 hover:bg-background"
              onClick={() => setShowDropdown(false)}
            >
              <Text size="sm" color="default">プロフィール</Text>
            </Link>
            <Link
              href="/settings"
              className="block px-4 py-2 hover:bg-background"
              onClick={() => setShowDropdown(false)}
            >
              <Text size="sm" color="default">設定</Text>
            </Link>
            <Button
              onClick={handleSignOut}
              disabled={isLoading}
              variant="text"
              className="w-full justify-start rounded-none px-4 py-2 text-sm"
            >
              {isLoading ? "ログアウト中..." : "ログアウト"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}