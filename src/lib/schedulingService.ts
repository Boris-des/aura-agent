import { prisma } from './prisma';
import { EnhancedTaskAutomationEngine } from './enhancedTaskEngine';
import { OpenRouterClient } from './openrouter';
import cron from 'node-cron';

export interface TaskSchedule {
  id: string;
  taskId: string;
  userId: string;
  cronPattern: string;
  isActive: boolean;
  lastRun?: Date;
  nextRun?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleCreateData {
  taskId: string;
  userId: string;
  cronPattern: string;
}

export class TaskSchedulingService {
  private static instance: TaskSchedulingService;
  private scheduledTasks: Map<string, cron.ScheduledTask> = new Map();
  private taskEngine: EnhancedTaskAutomationEngine;

  private constructor() {
    const openRouterClient = new OpenRouterClient(
      process.env.OPENROUTER_API_KEY || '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'
    );
    this.taskEngine = new EnhancedTaskAutomationEngine(openRouterClient);
  }

  static getInstance(): TaskSchedulingService {
    if (!TaskSchedulingService.instance) {
      TaskSchedulingService.instance = new TaskSchedulingService();
    }
    return TaskSchedulingService.instance;
  }

  // Validate cron pattern
  static isValidCronPattern(pattern: string): boolean {
    try {
      return cron.validate(pattern);
    } catch {
      return false;
    }
  }

  // Get next run time for cron pattern
  static getNextRunTime(cronPattern: string): Date | null {
    try {
      if (!this.isValidCronPattern(cronPattern)) return null;
      
      // This is a simplified calculation
      // In production, you'd use a proper cron parser
      const now = new Date();
      const nextRun = new Date(now.getTime() + 60000); // Add 1 minute as placeholder
      return nextRun;
    } catch {
      return null;
    }
  }

  // Create a new schedule
  async createSchedule(data: ScheduleCreateData): Promise<TaskSchedule> {
    if (!TaskSchedulingService.isValidCronPattern(data.cronPattern)) {
      throw new Error('Invalid cron pattern');
    }

    // Verify task exists and belongs to user
    const task = await this.taskEngine.getTask(data.taskId, data.userId);
    if (!task) {
      throw new Error('Task not found');
    }

    const nextRun = TaskSchedulingService.getNextRunTime(data.cronPattern);

    const schedule = await prisma.taskSchedule.create({
      data: {
        taskId: data.taskId,
        userId: data.userId,
        cronPattern: data.cronPattern,
        nextRun,
      },
    });

    // Start the scheduled task
    await this.startScheduledTask(schedule);

    return schedule;
  }

  // Start a scheduled task
  async startScheduledTask(schedule: TaskSchedule): Promise<void> {
    if (this.scheduledTasks.has(schedule.id)) {
      // Task already scheduled
      return;
    }

    const task = cron.schedule(schedule.cronPattern, async () => {
      try {
        console.log(`Executing scheduled task: ${schedule.taskId}`);
        
        // Update last run time
        await prisma.taskSchedule.update({
          where: { id: schedule.id },
          data: { 
            lastRun: new Date(),
            nextRun: TaskSchedulingService.getNextRunTime(schedule.cronPattern),
          },
        });

        // Execute the task
        await this.taskEngine.executeTask(schedule.taskId, schedule.userId);
        
        console.log(`Scheduled task completed: ${schedule.taskId}`);
      } catch (error) {
        console.error(`Scheduled task failed: ${schedule.taskId}`, error);
      }
    }, {
      scheduled: schedule.isActive,
    });

    this.scheduledTasks.set(schedule.id, task);
  }

  // Stop a scheduled task
  async stopScheduledTask(scheduleId: string): Promise<void> {
    const task = this.scheduledTasks.get(scheduleId);
    if (task) {
      task.stop();
      this.scheduledTasks.delete(scheduleId);
    }

    // Update database
    await prisma.taskSchedule.update({
      where: { id: scheduleId },
      data: { isActive: false },
    });
  }

  // Resume a scheduled task
  async resumeScheduledTask(scheduleId: string): Promise<void> {
    const schedule = await prisma.taskSchedule.findUnique({
      where: { id: scheduleId },
    });

    if (!schedule) {
      throw new Error('Schedule not found');
    }

    // Stop existing task if running
    await this.stopScheduledTask(scheduleId);

    // Update database
    await prisma.taskSchedule.update({
      where: { id: scheduleId },
      data: { isActive: true },
    });

    // Start the task
    await this.startScheduledTask({ ...schedule, isActive: true });
  }

  // Delete a schedule
  async deleteSchedule(scheduleId: string, userId: string): Promise<boolean> {
    try {
      // Stop the scheduled task
      await this.stopScheduledTask(scheduleId);

      // Delete from database
      await prisma.taskSchedule.deleteMany({
        where: { id: scheduleId, userId },
      });

      return true;
    } catch {
      return false;
    }
  }

  // Get user's schedules
  async getUserSchedules(userId: string): Promise<TaskSchedule[]> {
    return prisma.taskSchedule.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Get schedule by ID
  async getSchedule(scheduleId: string, userId: string): Promise<TaskSchedule | null> {
    return prisma.taskSchedule.findFirst({
      where: { id: scheduleId, userId },
    });
  }

  // Update schedule
  async updateSchedule(
    scheduleId: string, 
    userId: string, 
    updates: Partial<ScheduleCreateData>
  ): Promise<TaskSchedule> {
    if (updates.cronPattern && !TaskSchedulingService.isValidCronPattern(updates.cronPattern)) {
      throw new Error('Invalid cron pattern');
    }

    // Stop current task
    await this.stopScheduledTask(scheduleId);

    const updateData: any = { ...updates };
    if (updates.cronPattern) {
      updateData.nextRun = TaskSchedulingService.getNextRunTime(updates.cronPattern);
    }

    const schedule = await prisma.taskSchedule.update({
      where: { id: scheduleId },
      data: updateData,
    });

    // Restart if active
    if (schedule.isActive) {
      await this.startScheduledTask(schedule);
    }

    return schedule;
  }

  // Initialize all active schedules on startup
  async initializeSchedules(): Promise<void> {
    const activeSchedules = await prisma.taskSchedule.findMany({
      where: { isActive: true },
    });

    for (const schedule of activeSchedules) {
      await this.startScheduledTask(schedule);
    }

    console.log(`Initialized ${activeSchedules.length} scheduled tasks`);
  }

  // Get common cron patterns
  static getCommonPatterns(): Array<{ name: string; pattern: string; description: string }> {
    return [
      {
        name: 'Every minute',
        pattern: '* * * * *',
        description: 'Runs every minute',
      },
      {
        name: 'Every 5 minutes',
        pattern: '*/5 * * * *',
        description: 'Runs every 5 minutes',
      },
      {
        name: 'Every 15 minutes',
        pattern: '*/15 * * * *',
        description: 'Runs every 15 minutes',
      },
      {
        name: 'Every 30 minutes',
        pattern: '*/30 * * * *',
        description: 'Runs every 30 minutes',
      },
      {
        name: 'Every hour',
        pattern: '0 * * * *',
        description: 'Runs at the start of every hour',
      },
      {
        name: 'Every 6 hours',
        pattern: '0 */6 * * *',
        description: 'Runs every 6 hours',
      },
      {
        name: 'Every 12 hours',
        pattern: '0 */12 * * *',
        description: 'Runs every 12 hours',
      },
      {
        name: 'Daily at 9 AM',
        pattern: '0 9 * * *',
        description: 'Runs every day at 9:00 AM',
      },
      {
        name: 'Daily at 6 PM',
        pattern: '0 18 * * *',
        description: 'Runs every day at 6:00 PM',
      },
      {
        name: 'Weekly on Monday',
        pattern: '0 9 * * 1',
        description: 'Runs every Monday at 9:00 AM',
      },
      {
        name: 'Weekly on Friday',
        pattern: '0 17 * * 5',
        description: 'Runs every Friday at 5:00 PM',
      },
      {
        name: 'Monthly on 1st',
        pattern: '0 9 1 * *',
        description: 'Runs on the 1st of every month at 9:00 AM',
      },
    ];
  }

  // Stop all scheduled tasks (for shutdown)
  async stopAllTasks(): Promise<void> {
    for (const [scheduleId, task] of this.scheduledTasks) {
      task.stop();
    }
    this.scheduledTasks.clear();
    console.log('All scheduled tasks stopped');
  }
}

