import { NextRequest, NextResponse } from 'next/server';
import { ExportService, ExportFormat } from '@/lib/exportService';
import { EnhancedTaskAutomationEngine } from '@/lib/enhancedTaskEngine';
import { OpenRouterClient } from '@/lib/openrouter';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';
import fs from 'fs/promises';

const openRouterClient = new OpenRouterClient(
  process.env.OPENROUTER_API_KEY || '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'
);
const taskEngine = new EnhancedTaskAutomationEngine(openRouterClient);

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'exportTask':
        const { taskId, format } = params;
        
        if (!['pdf', 'docx', 'txt', 'json'].includes(format)) {
          return NextResponse.json(
            { success: false, error: 'Invalid export format' },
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

        const exportRecord = await ExportService.exportTask(task, format as ExportFormat);
        return NextResponse.json({ success: true, export: exportRecord });

      case 'getTaskExports':
        const { taskId: tId } = params;
        const task2 = await taskEngine.getTask(tId, user.id);
        if (!task2) {
          return NextResponse.json(
            { success: false, error: 'Task not found' },
            { status: 404 }
          );
        }

        const exports = await ExportService.getTaskExports(tId);
        return NextResponse.json({ success: true, exports });

      case 'deleteExport':
        const { exportId } = params;
        const deleted = await ExportService.deleteExport(exportId);
        return NextResponse.json({ success: true, deleted });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Export API Error:', error);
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
    const exportId = searchParams.get('exportId');

    switch (action) {
      case 'downloadExport':
        if (!exportId) {
          return NextResponse.json(
            { success: false, error: 'Export ID is required' },
            { status: 400 }
          );
        }

        const fileInfo = await ExportService.getExportFile(exportId);
        if (!fileInfo) {
          return NextResponse.json(
            { success: false, error: 'Export file not found' },
            { status: 404 }
          );
        }

        try {
          const fileContent = await fs.readFile(fileInfo.filePath);
          
          return new NextResponse(fileContent, {
            headers: {
              'Content-Type': 'application/octet-stream',
              'Content-Disposition': `attachment; filename="${fileInfo.filename}"`,
            },
          });
        } catch (error) {
          return NextResponse.json(
            { success: false, error: 'Failed to read export file' },
            { status: 500 }
          );
        }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Export API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

