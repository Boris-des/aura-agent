import { NextRequest } from 'next/server';
import { AuthService } from './auth';

export async function getAuthenticatedUser(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  return AuthService.getUserFromToken(token);
}

export function createAuthResponse(message: string, status: number = 401) {
  return Response.json({ success: false, error: message }, { status });
}

