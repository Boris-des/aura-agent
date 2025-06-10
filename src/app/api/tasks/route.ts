import { NextRequest, NextResponse } from 'next/server';
import { OpenRouterClient } from '@/lib/openrouter';
import { EnhancedTaskAutomationEngine } from '@/lib/enhancedTaskEngine';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

// Initialize the OpenRouter client and task engine
const openRouterClient = new OpenRouterClient(
  process.env.OPENROUTER_API_KEY || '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'
);
const taskEngine = new EnhancedTaskAutomationEngine(openRouterClient);

// Initialize templates on first load
taskEngine.initializeTemplates().catch(console.error);

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'createTask':
        const { title, description, template, parameters } = params;
        const task = await taskEngine.createTask(user.id, title, description, template, parameters);
        return NextResponse.json({ success: true, task });

      case 'executeTask':
        const { taskId, modelId } = params;
        const executedTask = await taskEngine.executeTask(taskId, user.id, modelId);
        return NextResponse.json({ success: true, task: executedTask });

      case 'createAndExecuteTask':
        const { title: t, description: d, template: tmpl, parameters: p, modelId: m } = params;
        const newTask = await taskEngine.createTask(user.id, t, d, tmpl, p);
        const completedTask = await taskEngine.executeTask(newTask.id, user.id, m);
        return NextResponse.json({ success: true, task: completedTask });

      case 'getTask':
        const { taskId: id } = params;
        const foundTask = await taskEngine.getTask(id, user.id);
        
        if (!foundTask) {
          return NextResponse.json(
            { success: false, error: 'Task not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({ success: true, task: foundTask });

      case 'getAllTasks':
        const allTasks = await taskEngine.getAllTasks(user.id);
        return NextResponse.json({ success: true, tasks: allTasks });

      case 'getTasksByStatus':
        const { status } = params;
        const tasksByStatus = await taskEngine.getTasksByStatus(user.id, status);
        return NextResponse.json({ success: true, tasks: tasksByStatus });

      case 'deleteTask':
        const { taskId: deleteId } = params;
        const deleted = await taskEngine.deleteTask(deleteId, user.id);
        return NextResponse.json({ success: true, deleted });

      case 'getTemplates':
        const templates = await taskEngine.getTaskTemplates();
        return NextResponse.json({ success: true, templates });

      case 'getTemplatesByCategory':
        const { category } = params;
        const templatesByCategory = await taskEngine.getTaskTemplatesByCategory(category);
        return NextResponse.json({ success: true, templates: templatesByCategory });

      case 'createTemplate':
        const { templateData } = params;
        const newTemplate = await taskEngine.createTaskTemplate(templateData);
        return NextResponse.json({ success: true, template: newTemplate });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('API Error:', error);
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
      case 'getAllTasks':
        const allTasks = await taskEngine.getAllTasks(user.id);
        return NextResponse.json({ success: true, tasks: allTasks });

      case 'getTemplates':
        const templates = await taskEngine.getTaskTemplates();
        return NextResponse.json({ success: true, templates });

      case 'getTask':
        const taskId = searchParams.get('taskId');
        if (!taskId) {
          return NextResponse.json(
            { success: false, error: 'Task ID is required' },
            { status: 400 }
          );
        }

        const task = await taskEngine.getTask(taskId, user.id);
        if (!task) {
          return NextResponse.json(
            { success: false, error: 'Task not found' },
            { status: 404 }
          );
        }

        return NextResponse.json({ success: true, task });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

