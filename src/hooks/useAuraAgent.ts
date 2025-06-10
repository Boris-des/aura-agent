'use client';

import { useState, useEffect } from 'react';

export interface Task {
  id: string;
  title: string;
  description: string;
  template: string;
  parameters: Record<string, string>;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  result?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface TaskTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  systemPrompt: string;
  userPromptTemplate: string;
  isActive: boolean;
}

export function useAuraAgent() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [templates, setTemplates] = useState<TaskTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('aura_token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  const refreshTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/tasks?action=getAllTasks', {
        headers: getAuthHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setTasks(data.tasks);
        }
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTemplates = async () => {
    try {
      const response = await fetch('/api/tasks?action=getTemplates', {
        headers: getAuthHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setTemplates(data.templates);
        }
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    }
  };

  const createAndExecuteTask = async (taskData: {
    title: string;
    description: string;
    template: string;
    parameters: Record<string, string>;
    modelId?: string;
  }): Promise<Task> => {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        action: 'createAndExecuteTask',
        ...taskData,
      }),
    });

    const data = await response.json();
    if (data.success) {
      await refreshTasks();
      return data.task;
    } else {
      throw new Error(data.error || 'Failed to create task');
    }
  };

  const deleteTask = async (taskId: string): Promise<void> => {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        action: 'deleteTask',
        taskId,
      }),
    });

    const data = await response.json();
    if (data.success) {
      await refreshTasks();
    } else {
      throw new Error(data.error || 'Failed to delete task');
    }
  };

  const exportTask = async (taskId: string, format: 'pdf' | 'docx' | 'txt' | 'json') => {
    const response = await fetch('/api/exports', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        action: 'exportTask',
        taskId,
        format,
      }),
    });

    const data = await response.json();
    if (data.success) {
      // Download the exported file
      const downloadResponse = await fetch(`/api/exports?action=downloadExport&exportId=${data.export.id}`, {
        headers: getAuthHeaders(),
      });
      
      if (downloadResponse.ok) {
        const blob = await downloadResponse.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `task_export_${taskId}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } else {
      throw new Error(data.error || 'Failed to export task');
    }
  };

  const sendChatMessage = async (message: string, systemPrompt?: string, modelId?: string): Promise<string> => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        prompt: message,
        systemPrompt,
        model: modelId,
      }),
    });

    const data = await response.json();
    if (data.success) {
      return data.response;
    } else {
      throw new Error(data.error || 'Failed to send message');
    }
  };

  // Load initial data
  useEffect(() => {
    const token = localStorage.getItem('aura_token');
    if (token) {
      refreshTasks();
      refreshTemplates();
    }
  }, []);

  return {
    tasks,
    templates,
    isLoading,
    refreshTasks,
    refreshTemplates,
    createAndExecuteTask,
    deleteTask,
    exportTask,
    sendChatMessage,
  };
}

