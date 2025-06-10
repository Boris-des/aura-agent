'use client';

import { useState } from 'react';

interface ChatInterfaceProps {
  onSendMessage: (message: string, systemPrompt?: string) => Promise<string | null>;
  loading: boolean;
}

export function ChatInterface({ onSendMessage, loading }: ChatInterfaceProps) {
  const [message, setMessage] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }>>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMessage = { role: 'user' as const, content: message, timestamp: new Date() };
    setChatHistory(prev => [...prev, userMessage]);

    const response = await onSendMessage(message, systemPrompt || undefined);
    
    if (response) {
      const assistantMessage = { role: 'assistant' as const, content: response, timestamp: new Date() };
      setChatHistory(prev => [...prev, assistantMessage]);
    }

    setMessage('');
  };

  const clearChat = () => {
    setChatHistory([]);
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">💬 Chat with Aura</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSystemPrompt(!showSystemPrompt)}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
          >
            {showSystemPrompt ? 'Hide' : 'Show'} System Prompt
          </button>
          {chatHistory.length > 0 && (
            <button
              onClick={clearChat}
              className="text-sm text-red-600 hover:text-red-800 transition-colors duration-200"
            >
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {showSystemPrompt && (
        <div className="mb-4">
          <label htmlFor="systemPrompt" className="block text-sm font-medium text-gray-700 mb-2">
            System Prompt (Optional)
          </label>
          <textarea
            id="systemPrompt"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter a system prompt to guide the AI's behavior..."
          />
        </div>
      )}

      <div className="mb-4 h-96 overflow-y-auto border border-gray-200 rounded-md p-4 bg-gray-50">
        {chatHistory.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-4xl mb-2">🤖</div>
              <p>Start a conversation with Aura!</p>
              <p className="text-sm mt-1">Ask questions, request help, or just chat.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((entry, index) => (
              <div
                key={index}
                className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    entry.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-900'
                  }`}
                >
                  <div className="flex items-center mb-1">
                    <span className="text-xs opacity-75">
                      {entry.role === 'user' ? '👤 You' : '🤖 Aura'}
                    </span>
                    <span className="text-xs opacity-50 ml-2">
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{entry.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex space-x-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !message.trim()}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {loading ? '🔄' : '📤'}
        </button>
      </form>
    </div>
  );
}

