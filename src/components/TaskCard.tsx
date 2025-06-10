'use client';

import { Task } from '@/lib/taskEngine';
import { formatDistanceToNow } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onDelete: (taskId: string) => void;
  onViewResult: (task: Task) => void;
}

export function TaskCard({ task, onDelete, onViewResult }: TaskCardProps) {
  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'in-progress':
        return '🔄';
      case 'completed':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{task.title}</h3>
          <p className="text-gray-600 text-sm mb-3">{task.description}</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
            <span className="mr-1">{getStatusIcon(task.status)}</span>
            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <span>Created {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</span>
        {task.completedAt && (
          <span>Completed {formatDistanceToNow(new Date(task.completedAt), { addSuffix: true })}</span>
        )}
      </div>

      {task.error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
          <p className="text-red-800 text-sm">
            <span className="font-medium">Error:</span> {task.error}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          {task.status === 'completed' && task.result && (
            <button
              onClick={() => onViewResult(task)}
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
            >
              📄 View Result
            </button>
          )}
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
        >
          🗑️ Delete
        </button>
      </div>
    </div>
  );
}

