import { Injectable } from "@nestjs/common";
import { PrismaService } from "@sesscribe/database";
import type {
  EnsureWorkspaceInput,
  UpsertWorkspaceMemberInput,
  WorkspaceMemberResponse,
  WorkspaceResponse,
} from "../dto";
import { DomainNotFoundError } from "../errors";
import { toWorkspaceMemberResponse, toWorkspaceResponse } from "./workspaces.mapper";

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureWorkspace(input: EnsureWorkspaceInput): Promise<WorkspaceResponse> {
    const workspace = await this.prisma.workspace.upsert({
      where: { externalWorkspaceId: input.externalWorkspaceId },
      update: { name: input.name },
      create: {
        externalWorkspaceId: input.externalWorkspaceId,
        name: input.name,
      },
    });
    return toWorkspaceResponse(workspace);
  }

  async findById(id: string): Promise<WorkspaceResponse | null> {
    const workspace = await this.prisma.workspace.findUnique({ where: { id } });
    return workspace ? toWorkspaceResponse(workspace) : null;
  }

  async getById(id: string): Promise<WorkspaceResponse> {
    const workspace = await this.findById(id);
    if (!workspace) {
      throw new DomainNotFoundError("Workspace", id);
    }
    return workspace;
  }

  async findByExternalId(externalWorkspaceId: string): Promise<WorkspaceResponse | null> {
    const workspace = await this.prisma.workspace.findUnique({
      where: { externalWorkspaceId },
    });
    return workspace ? toWorkspaceResponse(workspace) : null;
  }

  async upsertMember(input: UpsertWorkspaceMemberInput): Promise<WorkspaceMemberResponse> {
    const member = await this.prisma.workspaceMember.upsert({
      where: {
        workspaceId_externalUserId: {
          workspaceId: input.workspaceId,
          externalUserId: input.externalUserId,
        },
      },
      update: {
        email: input.email,
        role: input.role,
      },
      create: {
        workspaceId: input.workspaceId,
        externalUserId: input.externalUserId,
        email: input.email,
        role: input.role,
      },
    });
    return toWorkspaceMemberResponse(member);
  }

  async listMembers(workspaceId: string): Promise<WorkspaceMemberResponse[]> {
    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "asc" },
    });
    return members.map(toWorkspaceMemberResponse);
  }

  async removeMember(workspaceId: string, externalUserId: string): Promise<void> {
    await this.prisma.workspaceMember.deleteMany({
      where: { workspaceId, externalUserId },
    });
  }
}
