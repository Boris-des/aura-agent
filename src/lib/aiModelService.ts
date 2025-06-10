import { prisma } from './prisma';

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  modelId: string;
  description?: string;
  isActive: boolean;
  isPremium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_AI_MODELS: Omit<AIModel, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'DeepSeek R1 (Free)',
    provider: 'openrouter',
    modelId: 'deepseek/deepseek-r1-0528:free',
    description: 'Fast and efficient model for general tasks',
    isActive: true,
    isPremium: false,
  },
  {
    name: 'GPT-4o Mini',
    provider: 'openrouter',
    modelId: 'openai/gpt-4o-mini',
    description: 'OpenAI\'s efficient model for most tasks',
    isActive: true,
    isPremium: false,
  },
  {
    name: 'Claude 3.5 Sonnet',
    provider: 'openrouter',
    modelId: 'anthropic/claude-3.5-sonnet',
    description: 'Anthropic\'s most capable model for complex reasoning',
    isActive: true,
    isPremium: true,
  },
  {
    name: 'GPT-4o',
    provider: 'openrouter',
    modelId: 'openai/gpt-4o',
    description: 'OpenAI\'s most advanced multimodal model',
    isActive: true,
    isPremium: true,
  },
  {
    name: 'Llama 3.1 70B',
    provider: 'openrouter',
    modelId: 'meta-llama/llama-3.1-70b-instruct',
    description: 'Meta\'s powerful open-source model',
    isActive: true,
    isPremium: false,
  },
  {
    name: 'Gemini Pro 1.5',
    provider: 'openrouter',
    modelId: 'google/gemini-pro-1.5',
    description: 'Google\'s advanced model with large context window',
    isActive: true,
    isPremium: true,
  },
];

export class AIModelService {
  // Initialize default models in database
  static async initializeModels(): Promise<void> {
    for (const model of DEFAULT_AI_MODELS) {
      await prisma.aIModel.upsert({
        where: { name: model.name },
        update: model,
        create: model,
      });
    }
  }

  // Get all active models
  static async getActiveModels(): Promise<AIModel[]> {
    return prisma.aIModel.findMany({
      where: { isActive: true },
      orderBy: [
        { isPremium: 'asc' }, // Free models first
        { name: 'asc' },
      ],
    });
  }

  // Get models available to user based on their plan
  static async getAvailableModels(userPlan: string): Promise<AIModel[]> {
    const isPaidUser = userPlan !== 'free';
    
    return prisma.aIModel.findMany({
      where: {
        isActive: true,
        ...(isPaidUser ? {} : { isPremium: false }),
      },
      orderBy: [
        { isPremium: 'asc' },
        { name: 'asc' },
      ],
    });
  }

  // Get model by ID
  static async getModelById(id: string): Promise<AIModel | null> {
    return prisma.aIModel.findUnique({
      where: { id },
    });
  }

  // Get model by name
  static async getModelByName(name: string): Promise<AIModel | null> {
    return prisma.aIModel.findUnique({
      where: { name },
    });
  }

  // Check if user can use a specific model
  static async canUserUseModel(userId: string, modelId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true },
    });

    if (!user) return false;

    const model = await this.getModelById(modelId);
    if (!model || !model.isActive) return false;

    // If model is premium, user must have a paid plan
    if (model.isPremium && user.plan === 'free') {
      return false;
    }

    return true;
  }

  // Create new model
  static async createModel(modelData: Omit<AIModel, 'id' | 'createdAt' | 'updatedAt'>): Promise<AIModel> {
    return prisma.aIModel.create({
      data: modelData,
    });
  }

  // Update model
  static async updateModel(id: string, modelData: Partial<AIModel>): Promise<AIModel> {
    return prisma.aIModel.update({
      where: { id },
      data: modelData,
    });
  }

  // Delete model
  static async deleteModel(id: string): Promise<boolean> {
    try {
      await prisma.aIModel.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  }

  // Get default model for user plan
  static async getDefaultModel(userPlan: string): Promise<AIModel | null> {
    const isPaidUser = userPlan !== 'free';
    
    return prisma.aIModel.findFirst({
      where: {
        isActive: true,
        isPremium: false, // Always return a free model as default
      },
      orderBy: { name: 'asc' },
    });
  }
}

