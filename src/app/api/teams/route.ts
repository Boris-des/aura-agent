import { NextRequest, NextResponse } from 'next/server';
import { TeamCollaborationService } from '@/lib/teamCollaborationService';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'createTeam':
        const { name, description } = params;
        const team = await TeamCollaborationService.createTeam(user.id, { name, description });
        return NextResponse.json({ success: true, team });

      case 'inviteMember':
        const { teamId, userEmail, role } = params;
        const member = await TeamCollaborationService.inviteMember(user.id, {
          teamId,
          userEmail,
          role,
        });
        return NextResponse.json({ success: true, member });

      case 'removeMember':
        const { teamId: tId, memberId } = params;
        const removed = await TeamCollaborationService.removeMember(user.id, tId, memberId);
        return NextResponse.json({ success: true, removed });

      case 'updateMemberRole':
        const { teamId: tId2, memberId: mId, newRole } = params;
        const updatedMember = await TeamCollaborationService.updateMemberRole(
          user.id,
          tId2,
          mId,
          newRole
        );
        return NextResponse.json({ success: true, member: updatedMember });

      case 'shareTask':
        const { taskId, teamId: tId3, permissions } = params;
        const taskShare = await TeamCollaborationService.shareTask(user.id, {
          taskId,
          teamId: tId3,
          permissions,
        });
        return NextResponse.json({ success: true, taskShare });

      case 'removeTaskShare':
        const { shareId } = params;
        const shareRemoved = await TeamCollaborationService.removeTaskShare(user.id, shareId);
        return NextResponse.json({ success: true, removed: shareRemoved });

      case 'updateTeam':
        const { teamId: tId4, updates } = params;
        const updatedTeam = await TeamCollaborationService.updateTeam(user.id, tId4, updates);
        return NextResponse.json({ success: true, team: updatedTeam });

      case 'deleteTeam':
        const { teamId: tId5 } = params;
        const deleted = await TeamCollaborationService.deleteTeam(user.id, tId5);
        return NextResponse.json({ success: true, deleted });

      case 'leaveTeam':
        const { teamId: tId6 } = params;
        const left = await TeamCollaborationService.leaveTeam(user.id, tId6);
        return NextResponse.json({ success: true, left });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Teams API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'getUserTeams':
        const teams = await TeamCollaborationService.getUserTeams(user.id);
        return NextResponse.json({ success: true, teams });

      case 'getTeam':
        const teamId = searchParams.get('teamId');
        if (!teamId) {
          return NextResponse.json(
            { success: false, error: 'Team ID is required' },
            { status: 400 }
          );
        }

        const team = await TeamCollaborationService.getTeam(teamId, user.id);
        if (!team) {
          return NextResponse.json(
            { success: false, error: 'Team not found or access denied' },
            { status: 404 }
          );
        }

        return NextResponse.json({ success: true, team });

      case 'getTeamSharedTasks':
        const teamId2 = searchParams.get('teamId');
        if (!teamId2) {
          return NextResponse.json(
            { success: false, error: 'Team ID is required' },
            { status: 400 }
          );
        }

        const sharedTasks = await TeamCollaborationService.getTeamSharedTasks(teamId2, user.id);
        return NextResponse.json({ success: true, sharedTasks });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Teams API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

