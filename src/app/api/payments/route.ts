import { NextRequest, NextResponse } from 'next/server';
import { PaymentService } from '@/lib/paymentService';
import { getAuthenticatedUser, createAuthResponse } from '@/lib/middleware';

// Initialize plans on first load
PaymentService.initializePlans().catch(console.error);

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return createAuthResponse('Authentication required');
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'getPlans':
        const plans = await PaymentService.getActivePlans();
        return NextResponse.json({ success: true, plans });

      case 'getCurrentSubscription':
        const subscription = await PaymentService.getUserSubscription(user.id);
        return NextResponse.json({ success: true, subscription });

      case 'getUsageStats':
        const stats = await PaymentService.getUserUsageStats(user.id);
        return NextResponse.json({ success: true, stats });

      case 'getBillingHistory':
        const history = await PaymentService.getBillingHistory(user.id);
        return NextResponse.json({ success: true, history });

      case 'checkFeatureAccess':
        const feature = searchParams.get('feature');
        if (!feature) {
          return NextResponse.json(
            { success: false, error: 'Feature parameter is required' },
            { status: 400 }
          );
        }

        const hasAccess = await PaymentService.canUserAccessFeature(
          user.id,
          feature as any
        );
        return NextResponse.json({ success: true, hasAccess });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Payment API Error:', error);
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
      case 'subscribe':
        const { planId, paymentMethod } = params;
        
        if (!planId) {
          return NextResponse.json(
            { success: false, error: 'Plan ID is required' },
            { status: 400 }
          );
        }

        const paymentResult = await PaymentService.processPayment(
          user.id,
          planId,
          paymentMethod || 'mock'
        );

        if (!paymentResult.success) {
          return NextResponse.json(
            { success: false, error: paymentResult.error },
            { status: 400 }
          );
        }

        return NextResponse.json({ 
          success: true, 
          subscriptionId: paymentResult.subscriptionId 
        });

      case 'cancelSubscription':
        const canceled = await PaymentService.cancelSubscription(user.id);
        return NextResponse.json({ success: true, canceled });

      case 'checkUsageLimit':
        const { limitType } = params;
        
        if (!['maxTasks', 'maxTeams', 'maxSchedules'].includes(limitType)) {
          return NextResponse.json(
            { success: false, error: 'Invalid limit type' },
            { status: 400 }
          );
        }

        const usageCheck = await PaymentService.checkUsageLimit(user.id, limitType);
        return NextResponse.json({ success: true, usage: usageCheck });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Payment API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

