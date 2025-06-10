import { NextRequest, NextResponse } from 'next/server';
import { OpenRouterClient } from '@/lib/openrouter';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

const openRouterClient = new OpenRouterClient(
  process.env.OPENROUTER_API_KEY || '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'
);

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const body = await request.json();
    const { prompt, systemPrompt, model, options } = body;

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const response = await openRouterClient.generateResponse(
      prompt,
      systemPrompt,
      model,
      options
    );

    return NextResponse.json({ 
      success: true, 
      response,
      timestamp: new Date().toISOString(),
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

