import { NextRequest, NextResponse } from 'next/server';
import { TaskSchedulingService } from '@/lib/schedulingService';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

const schedulingService = TaskSchedulingService.getInstance();

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'createSchedule':
        const { taskId, cronPattern } = params;
        
        if (!TaskSchedulingService.isValidCronPattern(cronPattern)) {
          return NextResponse.json(
            { success: false, error: 'Invalid cron pattern' },
            { status: 400 }
          );
        }

        const schedule = await schedulingService.createSchedule({
          taskId,
          userId: user.id,
          cronPattern,
        });

        return NextResponse.json({ success: true, schedule });

      case 'updateSchedule':
        const { scheduleId, updates } = params;
        const updatedSchedule = await schedulingService.updateSchedule(
          scheduleId,
          user.id,
          updates
        );
        return NextResponse.json({ success: true, schedule: updatedSchedule });

      case 'stopSchedule':
        const { scheduleId: stopId } = params;
        await schedulingService.stopScheduledTask(stopId);
        return NextResponse.json({ success: true });

      case 'resumeSchedule':
        const { scheduleId: resumeId } = params;
        await schedulingService.resumeScheduledTask(resumeId);
        return NextResponse.json({ success: true });

      case 'deleteSchedule':
        const { scheduleId: deleteId } = params;
        const deleted = await schedulingService.deleteSchedule(deleteId, user.id);
        return NextResponse.json({ success: true, deleted });

      case 'validateCronPattern':
        const { pattern } = params;
        const isValid = TaskSchedulingService.isValidCronPattern(pattern);
        const nextRun = isValid ? TaskSchedulingService.getNextRunTime(pattern) : null;
        return NextResponse.json({ success: true, isValid, nextRun });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Scheduling API Error:', error);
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
      case 'getUserSchedules':
        const schedules = await schedulingService.getUserSchedules(user.id);
        return NextResponse.json({ success: true, schedules });

      case 'getSchedule':
        const scheduleId = searchParams.get('scheduleId');
        if (!scheduleId) {
          return NextResponse.json(
            { success: false, error: 'Schedule ID is required' },
            { status: 400 }
          );
        }

        const schedule = await schedulingService.getSchedule(scheduleId, user.id);
        if (!schedule) {
          return NextResponse.json(
            { success: false, error: 'Schedule not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({ success: true, schedule });

      case 'getCommonPatterns':
        const patterns = TaskSchedulingService.getCommonPatterns();
        return NextResponse.json({ success: true, patterns });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Scheduling API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

