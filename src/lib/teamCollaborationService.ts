import { prisma } from './prisma';

export interface Team {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: Date;
  user?: {
    id: string;
    email: string;
    name: string | null;
  };
}

export interface TeamTaskShare {
  id: string;
  taskId: string;
  teamId: string;
  permissions: 'read' | 'write' | 'admin';
  sharedAt: Date;
}

export interface CreateTeamData {
  name: string;
  description?: string;
}

export interface InviteMemberData {
  teamId: string;
  userEmail: string;
  role: 'admin' | 'member';
}

export interface ShareTaskData {
  taskId: string;
  teamId: string;
  permissions: 'read' | 'write' | 'admin';
}

export class TeamCollaborationService {
  // Create a new team
  static async createTeam(ownerId: string, data: CreateTeamData): Promise<Team> {
    const team = await prisma.team.create({
      data: {
        name: data.name,
        description: data.description,
        members: {
          create: {
            userId: ownerId,
            role: 'owner',
          },
        },
      },
    });

    return team;
  }

  // Get user's teams
  static async getUserTeams(userId: string): Promise<Array<Team & { memberCount: number; role: string }>> {
    const teams = await prisma.team.findMany({
      where: {
        members: {
          some: {
            userId,
          },
        },
      },
      include: {
        members: {
          where: { userId },
          select: { role: true },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return teams.map(team => ({
      id: team.id,
      name: team.name,
      description: team.description,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
      memberCount: team._count.members,
      role: team.members[0]?.role || 'member',
    }));
  }

  // Get team details
  static async getTeam(teamId: string, userId: string): Promise<(Team & { members: TeamMember[] }) | null> {
    // Check if user is a member of the team
    const membership = await prisma.teamMember.findFirst({
      where: { teamId, userId },
    });

    if (!membership) return null;

    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
          orderBy: { joinedAt: 'asc' },
        },
      },
    });

    return team;
  }

  // Invite user to team
  static async inviteMember(inviterId: string, data: InviteMemberData): Promise<TeamMember> {
    // Check if inviter has admin or owner role
    const inviterMembership = await prisma.teamMember.findFirst({
      where: {
        teamId: data.teamId,
        userId: inviterId,
        role: { in: ['owner', 'admin'] },
      },
    });

    if (!inviterMembership) {
      throw new Error('Insufficient permissions to invite members');
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: data.userEmail },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if user is already a member
    const existingMembership = await prisma.teamMember.findFirst({
      where: {
        teamId: data.teamId,
        userId: user.id,
      },
    });

    if (existingMembership) {
      throw new Error('User is already a member of this team');
    }

    // Create membership
    const membership = await prisma.teamMember.create({
      data: {
        teamId: data.teamId,
        userId: user.id,
        role: data.role,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    return membership;
  }

  // Remove member from team
  static async removeMember(removerId: string, teamId: string, memberId: string): Promise<boolean> {
    // Check if remover has admin or owner role
    const removerMembership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: removerId,
        role: { in: ['owner', 'admin'] },
      },
    });

    if (!removerMembership) {
      throw new Error('Insufficient permissions to remove members');
    }

    // Get member to be removed
    const memberToRemove = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: memberId,
      },
    });

    if (!memberToRemove) {
      throw new Error('Member not found');
    }

    // Cannot remove owner unless remover is also owner
    if (memberToRemove.role === 'owner' && removerMembership.role !== 'owner') {
      throw new Error('Cannot remove team owner');
    }

    // Remove member
    await prisma.teamMember.delete({
      where: { id: memberToRemove.id },
    });

    return true;
  }

  // Update member role
  static async updateMemberRole(
    updaterId: string,
    teamId: string,
    memberId: string,
    newRole: 'admin' | 'member'
  ): Promise<TeamMember> {
    // Check if updater has owner role
    const updaterMembership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: updaterId,
        role: 'owner',
      },
    });

    if (!updaterMembership) {
      throw new Error('Only team owners can update member roles');
    }

    // Update member role
    const updatedMember = await prisma.teamMember.update({
      where: {
        teamId_userId: {
          teamId,
          userId: memberId,
        },
      },
      data: { role: newRole },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    return updatedMember;
  }

  // Share task with team
  static async shareTask(userId: string, data: ShareTaskData): Promise<TeamTaskShare> {
    // Check if user owns the task
    const task = await prisma.task.findFirst({
      where: {
        id: data.taskId,
        userId,
      },
    });

    if (!task) {
      throw new Error('Task not found or access denied');
    }

    // Check if user is a member of the team
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId: data.teamId,
        userId,
      },
    });

    if (!membership) {
      throw new Error('You are not a member of this team');
    }

    // Check if task is already shared with this team
    const existingShare = await prisma.teamTaskShare.findFirst({
      where: {
        taskId: data.taskId,
        teamId: data.teamId,
      },
    });

    if (existingShare) {
      throw new Error('Task is already shared with this team');
    }

    // Create task share
    const taskShare = await prisma.teamTaskShare.create({
      data: {
        taskId: data.taskId,
        teamId: data.teamId,
        permissions: data.permissions,
      },
    });

    return taskShare;
  }

  // Get shared tasks for a team
  static async getTeamSharedTasks(teamId: string, userId: string): Promise<any[]> {
    // Check if user is a member of the team
    const membership = await prisma.teamMember.findFirst({
      where: { teamId, userId },
    });

    if (!membership) {
      throw new Error('Access denied');
    }

    const sharedTasks = await prisma.teamTaskShare.findMany({
      where: { teamId },
      include: {
        task: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { sharedAt: 'desc' },
    });

    return sharedTasks.map(share => ({
      ...share,
      task: {
        ...share.task,
        parameters: JSON.parse(share.task.parameters),
      },
    }));
  }

  // Remove task share
  static async removeTaskShare(userId: string, shareId: string): Promise<boolean> {
    // Get the task share
    const taskShare = await prisma.teamTaskShare.findUnique({
      where: { id: shareId },
      include: {
        task: true,
      },
    });

    if (!taskShare) {
      throw new Error('Task share not found');
    }

    // Check if user owns the task or has admin permissions in the team
    const isTaskOwner = taskShare.task.userId === userId;
    const isTeamAdmin = await prisma.teamMember.findFirst({
      where: {
        teamId: taskShare.teamId,
        userId,
        role: { in: ['owner', 'admin'] },
      },
    });

    if (!isTaskOwner && !isTeamAdmin) {
      throw new Error('Insufficient permissions');
    }

    // Remove task share
    await prisma.teamTaskShare.delete({
      where: { id: shareId },
    });

    return true;
  }

  // Update team details
  static async updateTeam(
    userId: string,
    teamId: string,
    updates: Partial<CreateTeamData>
  ): Promise<Team> {
    // Check if user has admin or owner role
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        role: { in: ['owner', 'admin'] },
      },
    });

    if (!membership) {
      throw new Error('Insufficient permissions to update team');
    }

    const team = await prisma.team.update({
      where: { id: teamId },
      data: updates,
    });

    return team;
  }

  // Delete team
  static async deleteTeam(userId: string, teamId: string): Promise<boolean> {
    // Check if user is the owner
    const membership = await prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        role: 'owner',
      },
    });

    if (!membership) {
      throw new Error('Only team owners can delete teams');
    }

    // Delete team (cascade will handle members and task shares)
    await prisma.team.delete({
      where: { id: teamId },
    });

    return true;
  }

  // Leave team
  static async leaveTeam(userId: string, teamId: string): Promise<boolean> {
    const membership = await prisma.teamMember.findFirst({
      where: { teamId, userId },
    });

    if (!membership) {
      throw new Error('You are not a member of this team');
    }

    // Owners cannot leave unless they transfer ownership first
    if (membership.role === 'owner') {
      const memberCount = await prisma.teamMember.count({
        where: { teamId },
      });

      if (memberCount > 1) {
        throw new Error('Team owners must transfer ownership before leaving');
      }
    }

    // Remove membership
    await prisma.teamMember.delete({
      where: { id: membership.id },
    });

    return true;
  }
}

