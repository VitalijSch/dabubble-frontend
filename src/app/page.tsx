import { LiveUpdates, WorkspaceHeader, WorkspaceMenu } from "@/features/workspace";

export default function ChatPage() {
  return (
    <div className="bg-surface flex h-dvh flex-col">
      <LiveUpdates />
      <WorkspaceHeader />
      <main className="flex min-h-0 flex-1 flex-col p-4 md:flex-row md:px-5 md:pt-5 md:pb-[25px]">
        <WorkspaceMenu />
      </main>
    </div>
  );
}
