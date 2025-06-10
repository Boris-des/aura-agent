import { NextRequest, NextResponse } from 'next/server';
import { AIModelService } from '@/lib/aiModelService';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

// Initialize models on first load
AIModelService.initializeModels().catch(console.error);

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'getAvailableModels':
        const availableModels = await AIModelService.getAvailableModels(user.plan);
        return NextResponse.json({ success: true, models: availableModels });

      case 'getAllModels':
        const allModels = await AIModelService.getActiveModels();
        return NextResponse.json({ success: true, models: allModels });

      case 'getDefaultModel':
        const defaultModel = await AIModelService.getDefaultModel(user.plan);
        return NextResponse.json({ success: true, model: defaultModel });

      case 'checkModelAccess':
        const modelId = searchParams.get('modelId');
        if (!modelId) {
          return NextResponse.json(
            { success: false, error: 'Model ID is required' },
            { status: 400 }
          );
        }

        const canUse = await AIModelService.canUserUseModel(user.id, modelId);
        return NextResponse.json({ success: true, canUse });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('AI Models API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { action, ...params } = body;

    switch (action) {
      case 'createModel':
        // Only allow admin users to create models (you can implement admin check)
        const { modelData } = params;
        const newModel = await AIModelService.createModel(modelData);
        return NextResponse.json({ success: true, model: newModel });

      case 'updateModel':
        // Only allow admin users to update models
        const { modelId, updateData } = params;
        const updatedModel = await AIModelService.updateModel(modelId, updateData);
        return NextResponse.json({ success: true, model: updatedModel });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('AI Models API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

