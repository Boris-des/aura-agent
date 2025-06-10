'use client';

import { useState } from 'react';
import { TaskTemplate } from '@/lib/taskEngine';

interface TaskCreatorProps {
  templates: TaskTemplate[];
  onCreateTask: (title: string, description: string, templateName: string, parameters: Record<string, string>) => void;
  loading: boolean;
}

export function TaskCreator({ templates, onCreateTask, loading }: TaskCreatorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TaskTemplate | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [parameters, setParameters] = useState<Record<string, string>>({});
  const [showForm, setShowForm] = useState(false);

  const handleTemplateSelect = (template: TaskTemplate) => {
    setSelectedTemplate(template);
    setTitle(template.name);
    setDescription(template.description);
    setParameters({});
    setShowForm(true);
  };

  const extractParametersFromTemplate = (template: string): string[] => {
    const matches = template.match(/{([^}]+)}/g);
    return matches ? matches.map(match => match.slice(1, -1)) : [];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;

    onCreateTask(title, description, selectedTemplate.name, parameters);
    
    // Reset form
    setSelectedTemplate(null);
    setTitle('');
    setDescription('');
    setParameters({});
    setShowForm(false);
  };

  const getCategoryIcon = (category: TaskTemplate['category']) => {
    switch (category) {
      case 'writing': return '✍️';
      case 'analysis': return '📊';
      case 'coding': return '💻';
      case 'creative': return '🎨';
      case 'research': return '🔍';
      case 'general': return '⚙️';
      default: return '📝';
    }
  };

  const getCategoryColor = (category: TaskTemplate['category']) => {
    switch (category) {
      case 'writing': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'analysis': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'coding': return 'bg-green-100 text-green-800 border-green-200';
      case 'creative': return 'bg-pink-100 text-pink-800 border-pink-200';
      case 'research': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'general': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (!showForm) {
    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">🚀 Create New Task</h2>
        <p className="text-gray-600 mb-6">Choose a template to get started with your AI-powered task automation.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => (
            <button
              key={template.name}
              onClick={() => handleTemplateSelect(template)}
              className="text-left p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg">{getCategoryIcon(template.category)}</span>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(template.category)}`}>
                  {template.category}
                </span>
              </div>
              <h3 className="font-medium text-gray-900 mb-1">{template.name}</h3>
              <p className="text-sm text-gray-600">{template.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const templateParameters = selectedTemplate ? extractParametersFromTemplate(selectedTemplate.userPromptTemplate) : [];

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Configure Task: {selectedTemplate?.name}</h2>
        <button
          onClick={() => setShowForm(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
        >
          ✕
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Task Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {templateParameters.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Template Parameters</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templateParameters.map((param) => (
                <div key={param}>
                  <label htmlFor={param} className="block text-sm font-medium text-gray-700 mb-2">
                    {param.charAt(0).toUpperCase() + param.slice(1).replace(/([A-Z])/g, ' $1')}
                  </label>
                  <input
                    type="text"
                    id={param}
                    value={parameters[param] || ''}
                    onChange={(e) => setParameters(prev => ({ ...prev, [param]: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder={`Enter ${param}`}
                    required
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? '🔄 Creating...' : '🚀 Create & Execute Task'}
          </button>
        </div>
      </form>
    </div>
  );
}

