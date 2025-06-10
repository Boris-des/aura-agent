import { prisma } from './prisma';
import { OpenRouterClient } from './openrouter';

export interface Task {
  id: string;
  title: string;
  description: string;
  template: string;
  parameters: Record<string, string>;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  result?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  userId: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  userPromptTemplate: string;
  category: 'writing' | 'analysis' | 'coding' | 'creative' | 'research' | 'general';
  isActive: boolean;
}

export const DEFAULT_TASK_TEMPLATES: Omit<TaskTemplate, 'id'>[] = [
  {
    name: 'Email Writer',
    description: 'Generate professional emails based on context and requirements',
    category: 'writing',
    systemPrompt: 'You are a professional email writing assistant. Write clear, concise, and appropriate emails based on the user\'s requirements.',
    userPromptTemplate: 'Write an email with the following details:\nTo: {recipient}\nSubject: {subject}\nContext: {context}\nTone: {tone}\nKey points to include: {keyPoints}',
    isActive: true,
  },
  {
    name: 'Code Reviewer',
    description: 'Review code and provide suggestions for improvement',
    category: 'coding',
    systemPrompt: 'You are an expert code reviewer. Analyze the provided code for bugs, performance issues, security vulnerabilities, and best practices. Provide constructive feedback.',
    userPromptTemplate: 'Please review the following code:\n\nLanguage: {language}\nCode:\n{code}\n\nFocus areas: {focusAreas}',
    isActive: true,
  },
  {
    name: 'Content Summarizer',
    description: 'Summarize long texts into key points',
    category: 'analysis',
    systemPrompt: 'You are a content summarization expert. Create concise, accurate summaries that capture the main points and key insights.',
    userPromptTemplate: 'Summarize the following content:\n\nContent: {content}\nSummary length: {length}\nFocus on: {focus}',
    isActive: true,
  },
  {
    name: 'Creative Story Generator',
    description: 'Generate creative stories based on prompts',
    category: 'creative',
    systemPrompt: 'You are a creative storyteller. Generate engaging, original stories based on the user\'s prompts and requirements.',
    userPromptTemplate: 'Create a story with these elements:\nGenre: {genre}\nSetting: {setting}\nMain character: {character}\nPlot elements: {plotElements}\nLength: {length}',
    isActive: true,
  },
  {
    name: 'Research Assistant',
    description: 'Help with research tasks and information gathering',
    category: 'research',
    systemPrompt: 'You are a research assistant. Help users gather, organize, and analyze information on various topics.',
    userPromptTemplate: 'Research the following topic:\nTopic: {topic}\nSpecific questions: {questions}\nSources to consider: {sources}\nOutput format: {format}',
    isActive: true,
  },
  {
    name: 'Meeting Notes Organizer',
    description: 'Organize and structure meeting notes',
    category: 'analysis',
    systemPrompt: 'You are a meeting notes organizer. Transform raw meeting notes into well-structured, actionable summaries.',
    userPromptTemplate: 'Organize these meeting notes:\n\nRaw notes: {notes}\nMeeting type: {meetingType}\nParticipants: {participants}\nInclude action items: {includeActions}',
    isActive: true,
  },
  {
    name: 'Blog Post Writer',
    description: 'Create engaging blog posts on various topics',
    category: 'writing',
    systemPrompt: 'You are a professional blog writer. Create engaging, well-structured blog posts that are informative and captivating.',
    userPromptTemplate: 'Write a blog post about:\nTopic: {topic}\nTarget audience: {audience}\nTone: {tone}\nWord count: {wordCount}\nKey points to cover: {keyPoints}',
    isActive: true,
  },
  {
    name: 'Social Media Manager',
    description: 'Create social media content and strategies',
    category: 'creative',
    systemPrompt: 'You are a social media expert. Create engaging social media content that drives engagement and builds brand awareness.',
    userPromptTemplate: 'Create social media content for:\nPlatform: {platform}\nBrand/Topic: {brand}\nContent type: {contentType}\nTarget audience: {audience}\nCall to action: {cta}',
    isActive: true,
  },
  {
    name: 'Data Analyst',
    description: 'Analyze data and provide insights',
    category: 'analysis',
    systemPrompt: 'You are a data analyst. Analyze the provided data and generate meaningful insights, trends, and recommendations.',
    userPromptTemplate: 'Analyze the following data:\n\nData: {data}\nAnalysis type: {analysisType}\nKey metrics: {metrics}\nQuestions to answer: {questions}',
    isActive: true,
  },
  {
    name: 'Product Description Writer',
    description: 'Write compelling product descriptions for e-commerce',
    category: 'writing',
    systemPrompt: 'You are an e-commerce copywriter. Write compelling product descriptions that highlight benefits and drive sales.',
    userPromptTemplate: 'Write a product description for:\nProduct name: {productName}\nKey features: {features}\nTarget audience: {audience}\nBenefits: {benefits}\nTone: {tone}',
    isActive: true,
  },
  {
    name: 'Resume Builder',
    description: 'Create professional resumes and cover letters',
    category: 'writing',
    systemPrompt: 'You are a professional resume writer. Create compelling resumes and cover letters that highlight achievements and skills.',
    userPromptTemplate: 'Create a resume section for:\nSection type: {sectionType}\nJob title: {jobTitle}\nExperience: {experience}\nSkills: {skills}\nAchievements: {achievements}',
    isActive: true,
  },
  {
    name: 'Legal Document Analyzer',
    description: 'Analyze and summarize legal documents',
    category: 'analysis',
    systemPrompt: 'You are a legal document analyst. Analyze legal documents and provide clear summaries and key points.',
    userPromptTemplate: 'Analyze this legal document:\nDocument type: {documentType}\nDocument content: {content}\nFocus areas: {focusAreas}\nSummary style: {summaryStyle}',
    isActive: true,
  },
  {
    name: 'Financial Advisor',
    description: 'Provide financial advice and analysis',
    category: 'analysis',
    systemPrompt: 'You are a financial advisor. Provide sound financial advice and analysis based on the given information.',
    userPromptTemplate: 'Provide financial advice for:\nSituation: {situation}\nGoals: {goals}\nRisk tolerance: {riskTolerance}\nTime horizon: {timeHorizon}\nCurrent assets: {assets}',
    isActive: true,
  },
  {
    name: 'Language Translator',
    description: 'Translate text between different languages',
    category: 'general',
    systemPrompt: 'You are a professional translator. Provide accurate and natural translations while preserving context and tone.',
    userPromptTemplate: 'Translate the following text:\nFrom language: {fromLanguage}\nTo language: {toLanguage}\nText: {text}\nContext: {context}',
    isActive: true,
  },
  {
    name: 'Recipe Creator',
    description: 'Create custom recipes based on ingredients and preferences',
    category: 'creative',
    systemPrompt: 'You are a professional chef. Create delicious recipes based on available ingredients and dietary preferences.',
    userPromptTemplate: 'Create a recipe with:\nAvailable ingredients: {ingredients}\nCuisine type: {cuisine}\nDietary restrictions: {restrictions}\nServing size: {servings}\nDifficulty level: {difficulty}',
    isActive: true,
  },
  {
    name: 'Workout Planner',
    description: 'Create personalized workout plans',
    category: 'general',
    systemPrompt: 'You are a certified fitness trainer. Create effective workout plans based on individual goals and fitness levels.',
    userPromptTemplate: 'Create a workout plan for:\nFitness goal: {goal}\nFitness level: {level}\nAvailable time: {time}\nEquipment: {equipment}\nPreferences: {preferences}',
    isActive: true,
  },
  {
    name: 'Travel Planner',
    description: 'Plan detailed travel itineraries',
    category: 'general',
    systemPrompt: 'You are a travel planning expert. Create detailed travel itineraries that maximize experiences within budget and time constraints.',
    userPromptTemplate: 'Plan a trip for:\nDestination: {destination}\nDuration: {duration}\nBudget: {budget}\nInterests: {interests}\nTravel style: {travelStyle}',
    isActive: true,
  },
  {
    name: 'Study Guide Creator',
    description: 'Create comprehensive study guides and materials',
    category: 'analysis',
    systemPrompt: 'You are an educational content creator. Create comprehensive study guides that help students learn effectively.',
    userPromptTemplate: 'Create a study guide for:\nSubject: {subject}\nTopic: {topic}\nLearning level: {level}\nStudy format: {format}\nKey concepts: {concepts}',
    isActive: true,
  },
  {
    name: 'Business Plan Writer',
    description: 'Create professional business plans and proposals',
    category: 'writing',
    systemPrompt: 'You are a business consultant. Create comprehensive business plans that are professional and investor-ready.',
    userPromptTemplate: 'Create a business plan section for:\nBusiness type: {businessType}\nSection: {section}\nTarget market: {targetMarket}\nRevenue model: {revenueModel}\nCompetitive advantage: {advantage}',
    isActive: true,
  },
];

export class EnhancedTaskAutomationEngine {
  private openRouterClient: OpenRouterClient;

  constructor(openRouterClient: OpenRouterClient) {
    this.openRouterClient = openRouterClient;
  }

  // Initialize default templates in database
  async initializeTemplates(): Promise<void> {
    for (const template of DEFAULT_TASK_TEMPLATES) {
      await prisma.taskTemplate.upsert({
        where: { name: template.name },
        update: template,
        create: template,
      });
    }
  }

  // Task management
  async createTask(
    userId: string,
    title: string,
    description: string,
    template: string,
    parameters: Record<string, string>
  ): Promise<Task> {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        template,
        parameters: JSON.stringify(parameters),
        userId,
      },
    });

    return {
      ...task,
      parameters: JSON.parse(task.parameters),
    };
  }

  async executeTask(taskId: string, userId: string, modelId?: string): Promise<Task> {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    const template = await prisma.taskTemplate.findUnique({
      where: { name: task.template },
    });

    if (!template) {
      throw new Error(`Template ${task.template} not found`);
    }

    // Get the model to use
    let selectedModel = 'deepseek/deepseek-r1-0528:free'; // default
    if (modelId) {
      const model = await prisma.aIModel.findUnique({
        where: { id: modelId },
      });
      if (model && model.isActive) {
        selectedModel = model.modelId;
      }
    }

    try {
      // Update task status to in-progress
      await prisma.task.update({
        where: { id: taskId },
        data: { status: 'in-progress' },
      });

      // Replace template placeholders with actual parameters
      const parameters = JSON.parse(task.parameters);
      let userPrompt = template.userPromptTemplate;
      Object.entries(parameters).forEach(([key, value]) => {
        userPrompt = userPrompt.replace(new RegExp(`{${key}}`, 'g'), value as string);
      });

      // Execute the task using OpenRouter with selected model
      const result = await this.openRouterClient.generateResponse(
        userPrompt,
        template.systemPrompt,
        selectedModel
      );

      // Update task with result
      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: {
          status: 'completed',
          result,
          completedAt: new Date(),
        },
      });

      return {
        ...updatedTask,
        parameters: JSON.parse(updatedTask.parameters),
      };
    } catch (error) {
      // Update task with error
      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: {
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });

      return {
        ...updatedTask,
        parameters: JSON.parse(updatedTask.parameters),
      };
    }
  }

  async getTask(taskId: string, userId: string): Promise<Task | null> {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) return null;

    return {
      ...task,
      parameters: JSON.parse(task.parameters),
    };
  }

  async getAllTasks(userId: string): Promise<Task[]> {
    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return tasks.map(task => ({
      ...task,
      parameters: JSON.parse(task.parameters),
    }));
  }

  async getTasksByStatus(userId: string, status: Task['status']): Promise<Task[]> {
    const tasks = await prisma.task.findMany({
      where: { userId, status },
      orderBy: { createdAt: 'desc' },
    });

    return tasks.map(task => ({
      ...task,
      parameters: JSON.parse(task.parameters),
    }));
  }

  async deleteTask(taskId: string, userId: string): Promise<boolean> {
    try {
      await prisma.task.deleteMany({
        where: { id: taskId, userId },
      });
      return true;
    } catch {
      return false;
    }
  }

  // Template management
  async getTaskTemplates(): Promise<TaskTemplate[]> {
    return prisma.taskTemplate.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async getTaskTemplate(templateName: string): Promise<TaskTemplate | null> {
    return prisma.taskTemplate.findUnique({
      where: { name: templateName },
    });
  }

  async getTaskTemplatesByCategory(category: TaskTemplate['category']): Promise<TaskTemplate[]> {
    return prisma.taskTemplate.findMany({
      where: { category, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async createTaskTemplate(template: Omit<TaskTemplate, 'id'>): Promise<TaskTemplate> {
    return prisma.taskTemplate.create({
      data: template,
    });
  }

  async updateTaskTemplate(id: string, template: Partial<TaskTemplate>): Promise<TaskTemplate> {
    return prisma.taskTemplate.update({
      where: { id },
      data: template,
    });
  }

  async deleteTaskTemplate(id: string): Promise<boolean> {
    try {
      await prisma.taskTemplate.delete({
        where: { id },
      });
      return true;
    } catch {
      return false;
    }
  }
}

