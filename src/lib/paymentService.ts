import { prisma } from './prisma';

export interface PaymentPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: PlanFeatures;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlanFeatures {
  maxTasks: number;
  maxTeams: number;
  maxSchedules: number;
  premiumModels: boolean;
  exportFormats: string[];
  prioritySupport: boolean;
  apiAccess: boolean;
  customTemplates: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_PAYMENT_PLANS: Omit<PaymentPlan, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Free',
    price: 0,
    currency: 'USD',
    interval: 'month',
    features: {
      maxTasks: 10,
      maxTeams: 1,
      maxSchedules: 2,
      premiumModels: false,
      exportFormats: ['txt', 'json'],
      prioritySupport: false,
      apiAccess: false,
      customTemplates: false,
    },
    isActive: true,
  },
  {
    name: 'Pro',
    price: 19.99,
    currency: 'USD',
    interval: 'month',
    features: {
      maxTasks: 100,
      maxTeams: 5,
      maxSchedules: 20,
      premiumModels: true,
      exportFormats: ['txt', 'json', 'pdf', 'docx'],
      prioritySupport: true,
      apiAccess: true,
      customTemplates: true,
    },
    isActive: true,
  },
  {
    name: 'Enterprise',
    price: 99.99,
    currency: 'USD',
    interval: 'month',
    features: {
      maxTasks: -1, // unlimited
      maxTeams: -1, // unlimited
      maxSchedules: -1, // unlimited
      premiumModels: true,
      exportFormats: ['txt', 'json', 'pdf', 'docx'],
      prioritySupport: true,
      apiAccess: true,
      customTemplates: true,
    },
    isActive: true,
  },
];

export class PaymentService {
  // Initialize default plans
  static async initializePlans(): Promise<void> {
    for (const plan of DEFAULT_PAYMENT_PLANS) {
      await prisma.paymentPlan.upsert({
        where: { name: plan.name },
        update: {
          ...plan,
          features: JSON.stringify(plan.features),
        },
        create: {
          ...plan,
          features: JSON.stringify(plan.features),
        },
      });
    }
  }

  // Get all active plans
  static async getActivePlans(): Promise<PaymentPlan[]> {
    const plans = await prisma.paymentPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    return plans.map(plan => ({
      ...plan,
      features: JSON.parse(plan.features),
    }));
  }

  // Get plan by ID
  static async getPlanById(planId: string): Promise<PaymentPlan | null> {
    const plan = await prisma.paymentPlan.findUnique({
      where: { id: planId },
    });

    if (!plan) return null;

    return {
      ...plan,
      features: JSON.parse(plan.features),
    };
  }

  // Get plan by name
  static async getPlanByName(name: string): Promise<PaymentPlan | null> {
    const plan = await prisma.paymentPlan.findUnique({
      where: { name },
    });

    if (!plan) return null;

    return {
      ...plan,
      features: JSON.parse(plan.features),
    };
  }

  // Get user's current subscription
  static async getUserSubscription(userId: string): Promise<(Subscription & { plan: PaymentPlan }) | null> {
    const subscription = await prisma.subscription.findUnique({
      where: { userId },
    });

    if (!subscription) {
      // Return free plan as default
      const freePlan = await this.getPlanByName('Free');
      if (!freePlan) return null;

      return {
        id: 'free',
        userId,
        planId: freePlan.id,
        status: 'active',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        createdAt: new Date(),
        updatedAt: new Date(),
        plan: freePlan,
      };
    }

    const plan = await this.getPlanById(subscription.planId);
    if (!plan) return null;

    return {
      ...subscription,
      plan,
    };
  }

  // Create or update subscription (mock implementation)
  static async createSubscription(userId: string, planId: string): Promise<Subscription> {
    const plan = await this.getPlanById(planId);
    if (!plan) {
      throw new Error('Plan not found');
    }

    // For free plan, don't create a subscription record
    if (plan.name === 'Free') {
      // Delete existing subscription if any
      await prisma.subscription.deleteMany({
        where: { userId },
      });

      // Update user plan
      await prisma.user.update({
        where: { id: userId },
        data: { plan: 'free' },
      });

      throw new Error('Free plan does not require subscription');
    }

    const now = new Date();
    const periodEnd = new Date();
    if (plan.interval === 'month') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }

    // Create or update subscription
    const subscription = await prisma.subscription.upsert({
      where: { userId },
      update: {
        planId,
        status: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
      create: {
        userId,
        planId,
        status: 'active',
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
      },
    });

    // Update user plan
    await prisma.user.update({
      where: { id: userId },
      data: { plan: plan.name.toLowerCase() },
    });

    return subscription;
  }

  // Cancel subscription
  static async cancelSubscription(userId: string): Promise<boolean> {
    try {
      await prisma.subscription.update({
        where: { userId },
        data: { status: 'canceled' },
      });

      // Update user to free plan
      await prisma.user.update({
        where: { id: userId },
        data: { plan: 'free' },
      });

      return true;
    } catch {
      return false;
    }
  }

  // Check if user can access feature
  static async canUserAccessFeature(userId: string, feature: keyof PlanFeatures): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) return false;

    const planFeatures = subscription.plan.features;
    return planFeatures[feature] === true;
  }

  // Check usage limits
  static async checkUsageLimit(
    userId: string,
    limitType: 'maxTasks' | 'maxTeams' | 'maxSchedules'
  ): Promise<{ allowed: boolean; current: number; limit: number }> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) {
      return { allowed: false, current: 0, limit: 0 };
    }

    const limit = subscription.plan.features[limitType];
    
    // Get current usage
    let current = 0;
    switch (limitType) {
      case 'maxTasks':
        current = await prisma.task.count({ where: { userId } });
        break;
      case 'maxTeams':
        current = await prisma.teamMember.count({ where: { userId } });
        break;
      case 'maxSchedules':
        current = await prisma.taskSchedule.count({ where: { userId } });
        break;
    }

    const allowed = limit === -1 || current < limit;
    
    return { allowed, current, limit };
  }

  // Get usage statistics
  static async getUserUsageStats(userId: string): Promise<{
    tasks: { current: number; limit: number };
    teams: { current: number; limit: number };
    schedules: { current: number; limit: number };
    plan: PaymentPlan;
  }> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) {
      throw new Error('No subscription found');
    }

    const [tasksUsage, teamsUsage, schedulesUsage] = await Promise.all([
      this.checkUsageLimit(userId, 'maxTasks'),
      this.checkUsageLimit(userId, 'maxTeams'),
      this.checkUsageLimit(userId, 'maxSchedules'),
    ]);

    return {
      tasks: { current: tasksUsage.current, limit: tasksUsage.limit },
      teams: { current: teamsUsage.current, limit: teamsUsage.limit },
      schedules: { current: schedulesUsage.current, limit: schedulesUsage.limit },
      plan: subscription.plan,
    };
  }

  // Mock payment processing
  static async processPayment(
    userId: string,
    planId: string,
    paymentMethod: string
  ): Promise<{ success: boolean; subscriptionId?: string; error?: string }> {
    try {
      // This is a mock implementation
      // In production, you would integrate with Stripe, PayPal, etc.
      
      const plan = await this.getPlanById(planId);
      if (!plan) {
        return { success: false, error: 'Plan not found' };
      }

      if (plan.name === 'Free') {
        return { success: false, error: 'Free plan does not require payment' };
      }

      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Create subscription
      const subscription = await this.createSubscription(userId, planId);

      return { success: true, subscriptionId: subscription.id };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Payment processing failed' 
      };
    }
  }

  // Get billing history (mock)
  static async getBillingHistory(userId: string): Promise<Array<{
    id: string;
    date: Date;
    amount: number;
    currency: string;
    plan: string;
    status: string;
  }>> {
    // This is a mock implementation
    // In production, you would fetch from payment processor
    
    const subscription = await this.getUserSubscription(userId);
    if (!subscription || subscription.plan.name === 'Free') {
      return [];
    }

    // Generate mock billing history
    const history = [];
    const now = new Date();
    
    for (let i = 0; i < 3; i++) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      
      history.push({
        id: `inv_${Date.now()}_${i}`,
        date,
        amount: subscription.plan.price,
        currency: subscription.plan.currency,
        plan: subscription.plan.name,
        status: 'paid',
      });
    }

    return history;
  }
}

