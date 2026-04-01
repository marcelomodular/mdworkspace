import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getSession } from "@/features/auth/server/get-session";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ workspaceSlug: string }>;
}) {
  const { workspaceSlug } = await params;
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <AppShell workspaceSlug={workspaceSlug} header={workspaceSlug}>
      {children}
    </AppShell>
  );
}
