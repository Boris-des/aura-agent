'use client';

import { useState, useEffect } from 'react';
import { TaskCreator } from '@/components/TaskCreator';
import { TaskCard } from '@/components/TaskCard';
import { ChatInterface } from '@/components/ChatInterface';
import { TaskResultModal } from '@/components/TaskResultModal';
import { AuthModal } from '@/components/AuthModal';
import { UserDashboard } from '@/components/UserDashboard';
import { useAuraAgent } from '@/hooks/useAuraAgent';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'tasks' | 'chat' | 'dashboard'>('tasks');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { 
    tasks, 
    isLoading: tasksLoading, 
    createAndExecuteTask, 
    deleteTask,
    refreshTasks 
  } = useAuraAgent();

  // Check authentication status on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('aura_token');
      if (!token) {
        setIsLoading(false);
        setShowAuthModal(true);
        return;
      }

      const response = await fetch('/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setShowAuthModal(false);
      } else {
        localStorage.removeItem('aura_token');
        setShowAuthModal(true);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setShowAuthModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (userData: any, token: string) => {
    localStorage.setItem('aura_token', token);
    setUser(userData);
    setShowAuthModal(false);
    refreshTasks();
  };

  const handleLogout = () => {
    localStorage.removeItem('aura_token');
    setUser(null);
    setShowAuthModal(true);
  };

  const handleTaskCreate = async (taskData: any) => {
    try {
      const task = await createAndExecuteTask(taskData);
      setSelectedTask(task);
    } catch (error) {
      console.error('Task creation failed:', error);
    }
  };

  const handleTaskDelete = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      console.error('Task deletion failed:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Aura AI Agent...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">✨ Aura AI Agent</h1>
            <p className="text-xl text-gray-600 mb-8">Your intelligent task automation assistant</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
            </button>
          </div>
        </div>
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">✨ Aura AI Agent</h1>
              <span className="ml-3 text-sm text-gray-500">Your intelligent task automation assistant</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Welcome, {user.name || user.email}</span>
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                  {user.plan || 'Free'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'tasks'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              🚀 Task Automation
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'chat'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              💬 Chat with Aura
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              📊 Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'tasks' && (
          <div className="space-y-8">
            <TaskCreator onTaskCreate={handleTaskCreate} />
            
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">📋 Your Tasks</h2>
              {tasksLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading tasks...</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                  <div className="text-6xl mb-4">🎯</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks yet</h3>
                  <p className="text-gray-600">Create your first task using one of the templates above to get started with AI automation!</p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onView={() => setSelectedTask(task)}
                      onDelete={() => handleTaskDelete(task.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <ChatInterface />
        )}

        {activeTab === 'dashboard' && (
          <UserDashboard user={user} />
        )}
      </main>

      {/* Task Result Modal */}
      {selectedTask && (
        <TaskResultModal
          task={selectedTask}
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500">
            <p>
              Powered by{' '}
              <a href="#" className="text-blue-600 hover:text-blue-700">
                Aura AI Agent
              </a>{' '}
              • Built with Next.js, TypeScript, and OpenRouter API
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

