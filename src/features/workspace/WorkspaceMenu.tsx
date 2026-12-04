import { ChannelsMenu } from "./ChannelsMenu";
import { DirectMessagesMenu } from "./DirectMessagesMenu";
import { WorkspaceTitle } from "./WorkspaceTitle";

export function WorkspaceMenu() {
  return (
    <nav
      aria-label="Workspace-Menü"
      className="flex w-full flex-col gap-[25px] rounded-[30px] bg-white px-[30px] py-8 md:w-[366px]"
    >
      <WorkspaceTitle />
      <ChannelsMenu />
      <DirectMessagesMenu />
    </nav>
  );
}
