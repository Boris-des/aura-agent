export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  result?: string;
  error?: string;
}

export interface TaskTemplate {
  name: string;
  description: string;
  systemPrompt: string;
  userPromptTemplate: string;
  category: 'writing' | 'analysis' | 'coding' | 'creative' | 'research' | 'general';
}

export const TASK_TEMPLATES: TaskTemplate[] = [
  {
    name: 'Email Writer',
    description: 'Generate professional emails based on context and requirements',
    category: 'writing',
    systemPrompt: 'You are a professional email writing assistant. Write clear, concise, and appropriate emails based on the user\'s requirements.',
    userPromptTemplate: 'Write an email with the following details:\nTo: {recipient}\nSubject: {subject}\nContext: {context}\nTone: {tone}\nKey points to include: {keyPoints}'
  },
  {
    name: 'Code Reviewer',
    description: 'Review code and provide suggestions for improvement',
    category: 'coding',
    systemPrompt: 'You are an expert code reviewer. Analyze the provided code for bugs, performance issues, security vulnerabilities, and best practices. Provide constructive feedback.',
    userPromptTemplate: 'Please review the following code:\n\nLanguage: {language}\nCode:\n{code}\n\nFocus areas: {focusAreas}'
  },
  {
    name: 'Content Summarizer',
    description: 'Summarize long texts into key points',
    category: 'analysis',
    systemPrompt: 'You are a content summarization expert. Create concise, accurate summaries that capture the main points and key insights.',
    userPromptTemplate: 'Summarize the following content:\n\nContent: {content}\nSummary length: {length}\nFocus on: {focus}'
  },
  {
    name: 'Creative Story Generator',
    description: 'Generate creative stories based on prompts',
    category: 'creative',
    systemPrompt: 'You are a creative storyteller. Generate engaging, original stories based on the user\'s prompts and requirements.',
    userPromptTemplate: 'Create a story with these elements:\nGenre: {genre}\nSetting: {setting}\nMain character: {character}\nPlot elements: {plotElements}\nLength: {length}'
  },
  {
    name: 'Research Assistant',
    description: 'Help with research tasks and information gathering',
    category: 'research',
    systemPrompt: 'You are a research assistant. Help users gather, organize, and analyze information on various topics.',
    userPromptTemplate: 'Research the following topic:\nTopic: {topic}\nSpecific questions: {questions}\nSources to consider: {sources}\nOutput format: {format}'
  },
  {
    name: 'Meeting Notes Organizer',
    description: 'Organize and structure meeting notes',
    category: 'analysis',
    systemPrompt: 'You are a meeting notes organizer. Transform raw meeting notes into well-structured, actionable summaries.',
    userPromptTemplate: 'Organize these meeting notes:\n\nRaw notes: {notes}\nMeeting type: {meetingType}\nParticipants: {participants}\nInclude action items: {includeActions}'
  }
];

export class TaskAutomationEngine {
  private tasks: Map<string, Task> = new Map();
  private openRouterClient: any;

  constructor(openRouterClient: any) {
    this.openRouterClient = openRouterClient;
  }

  generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  createTask(title: string, description: string): Task {
    const task: Task = {
      id: this.generateTaskId(),
      title,
      description,
      status: 'pending',
      createdAt: new Date(),
    };

    this.tasks.set(task.id, task);
    return task;
  }

  async executeTask(taskId: string, template: TaskTemplate, parameters: Record<string, string>): Promise<Task> {
    const task = this.tasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }

    try {
      task.status = 'in-progress';
      this.tasks.set(taskId, task);

      // Replace template placeholders with actual parameters
      let userPrompt = template.userPromptTemplate;
      Object.entries(parameters).forEach(([key, value]) => {
        userPrompt = userPrompt.replace(new RegExp(`{${key}}`, 'g'), value);
      });

      // Execute the task using OpenRouter
      const result = await this.openRouterClient.generateResponse(
        userPrompt,
        template.systemPrompt
      );

      task.status = 'completed';
      task.result = result;
      task.completedAt = new Date();
    } catch (error) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : 'Unknown error';
    }

    this.tasks.set(taskId, task);
    return task;
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  getAllTasks(): Task[] {
    return Array.from(this.tasks.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  getTasksByStatus(status: Task['status']): Task[] {
    return this.getAllTasks().filter(task => task.status === status);
  }

  deleteTask(taskId: string): boolean {
    return this.tasks.delete(taskId);
  }

  getTaskTemplate(templateName: string): TaskTemplate | undefined {
    return TASK_TEMPLATES.find(template => template.name === templateName);
  }

  getTaskTemplatesByCategory(category: TaskTemplate['category']): TaskTemplate[] {
    return TASK_TEMPLATES.filter(template => template.category === category);
  }
}

