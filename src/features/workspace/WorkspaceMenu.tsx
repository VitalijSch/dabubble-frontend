import { ChannelsMenu } from "./ChannelsMenu";
import { DirectMessagesMenu } from "./DirectMessagesMenu";
import { HidableWorkspaceMenu } from "./HidableWorkspaceMenu";
import { InvitationsMenu } from "./InvitationsMenu";
import { WorkspaceTitle } from "./WorkspaceTitle";

export function WorkspaceMenu() {
  return (
    <HidableWorkspaceMenu>
      <nav
        aria-label="Workspace-Menü"
        className="flex min-h-0 w-full flex-col gap-[25px] rounded-[30px] bg-white px-[30px] py-8 md:w-[366px]"
      >
        <WorkspaceTitle />
        <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-[25px] overflow-y-auto px-1">
          <ChannelsMenu />
          <InvitationsMenu />
          <DirectMessagesMenu />
        </div>
      </nav>
    </HidableWorkspaceMenu>
  );
}
