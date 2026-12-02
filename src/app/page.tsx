import { WorkspaceHeader } from "@/features/workspace";

export default function ChatPage() {
  return (
    <div className="bg-surface flex min-h-dvh flex-col">
      <WorkspaceHeader />
      <main className="flex flex-1 flex-col" />
    </div>
  );
}
