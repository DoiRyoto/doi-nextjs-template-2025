import { redirect } from "next/navigation";

import { getCurrentUser } from "@/common/lib/auth/getCurrentUser";

import { TodoFormPresenter } from "../presenter";

/**
 * TodoFormのコンテナ層（Server Component）
 * データの準備を行い、UIはPresenterに委譲
 */
export async function TodoFormContainer() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  
  const userId = user.id;
  return <TodoFormPresenter userId={userId} />;
}
