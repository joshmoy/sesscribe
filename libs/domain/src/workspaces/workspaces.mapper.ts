import type { Workspace, WorkspaceMember } from "@prisma/client";
import type { WorkspaceMemberResponse, WorkspaceResponse } from "../dto";

export function toWorkspaceResponse(workspace: Workspace): WorkspaceResponse {
  return {
    id: workspace.id,
    externalWorkspaceId: workspace.externalWorkspaceId,
    name: workspace.name,
    createdAt: workspace.createdAt,
    updatedAt: workspace.updatedAt,
  };
}

export function toWorkspaceMemberResponse(member: WorkspaceMember): WorkspaceMemberResponse {
  return {
    id: member.id,
    workspaceId: member.workspaceId,
    externalUserId: member.externalUserId,
    email: member.email,
    role: member.role,
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
  };
}
