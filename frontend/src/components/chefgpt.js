// components/ChefGPTChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Send, ChefHat, Sparkles, Copy, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ChefGPTChat = ({ onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "👨‍🍳 Hi! I'm ChefGPT. I can help you substitute ingredients based on YOUR dietary preferences. Try asking: 'What can I use instead of eggs?' or 'I need a dairy-free substitute for heavy cream'",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      id: messages.length + 1,
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
const response = await fetch('http://localhost:8001/api/chefgpt/chat/', {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('access_token')}`
  },
  body: JSON.stringify({ 
    message: input,
    user_id: user?.id 
  })
});
      const data = await response.json();
      
      const aiMessage = {
        id: messages.length + 2,
        role: 'assistant',
        content: data.response || data.message,
        timestamp: new Date(),
        suggestions: data.suggestions || []
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: messages.length + 2,
        role: 'assistant',
        content: "⚠️ Connection issue. Please try asking: 'What can replace milk in pancakes?'",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "What can I substitute for eggs in cookies?",
    "Dairy-free butter alternative",
    "Replace flour in cake (gluten-free)",
    "Vegan substitute for honey",
    "No cream for pasta sauce - what to use?"
  ];

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    // Optional: Show toast notification
  };

  return (
    <div className="flex flex-col h-[600px] bg-gradient-to-b from-gray-50 to-orange-50 rounded-2xl shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 p-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <ChefHat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">ChefGPT</h1>
              <p className="text-orange-100 text-sm">Personalized ingredient substitution</p>
            </div>
          </div>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="p-3 bg-white/50 border-b">
        <p className="text-sm text-gray-600 mb-2">Quick suggestions:</p>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => setInput(prompt)}
              className="px-3 py-1.5 bg-white border border-orange-200 rounded-full text-sm text-gray-700 hover:bg-orange-50 hover:border-orange-300 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-4 ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white'
                  : 'bg-white border border-orange-100 shadow-sm'
              }`}
            >
              <div className="prose prose-sm max-w-none">
                {msg.content.split('\n').map((line, i) => (
                  <p key={i} className="mb-2 last:mb-0">
                    {line}
                  </p>
                ))}
              </div>
              
              {msg.role === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && (
                <div className="mt-3 p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
                  <h4 className="font-semibold text-orange-800 mb-2">Quick Summary:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {msg.suggestions.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/20">
                <span className="text-xs opacity-75">
                  {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
                {msg.role === 'assistant' && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleCopy(msg.content)}
                      className="p-1 hover:bg-orange-100 rounded"
                      title="Copy to clipboard"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button className="p-1 hover:bg-orange-100 rounded">
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button className="p-1 hover:bg-orange-100 rounded">
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-orange-200 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                </div>
                <span className="text-sm text-gray-600">Checking your preferences...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="border-t bg-white p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about ingredient substitutions based on your preferences..."
            className="flex-1 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {loading ? '...' : 'Ask'}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          AI analyzes your dietary preferences • Responses personalized for you
        </p>
      </form>
    </div>
  );
};

export default ChefGPTChat;