'use client';

import { Task } from '@/lib/taskEngine';

interface TaskResultModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TaskResultModal({ task, isOpen, onClose }: TaskResultModalProps) {
  if (!isOpen || !task) return null;

  const copyToClipboard = async () => {
    if (task.result) {
      try {
        await navigator.clipboard.writeText(task.result);
        // You could add a toast notification here
      } catch (err) {
        console.error('Failed to copy to clipboard:', err);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{task.title}</h2>
            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {task.result ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">✨ AI Generated Result</h3>
                <button
                  onClick={copyToClipboard}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                >
                  📋 Copy to Clipboard
                </button>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-900 font-mono">
                  {task.result}
                </pre>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🤔</div>
              <p className="text-gray-600">No result available for this task.</p>
            </div>
          )}

          {task.error && (
            <div className="mt-6">
              <h3 className="text-lg font-medium text-red-900 mb-2">❌ Error</h3>
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-800">{task.error}</p>
              </div>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Status:</span>
                <span className="ml-2 capitalize">{task.status}</span>
              </div>
              <div>
                <span className="font-medium">Created:</span>
                <span className="ml-2">{new Date(task.createdAt).toLocaleString()}</span>
              </div>
              {task.completedAt && (
                <div>
                  <span className="font-medium">Completed:</span>
                  <span className="ml-2">{new Date(task.completedAt).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

