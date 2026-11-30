'use client';

import { apiFetch } from '@/utils/api';

import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, User, Trash2, Plus, Sparkles, MessageSquare } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function MentorPage() {
  const { user, loading: authLoading, getToken } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [currentId, setCurrentId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {
    try {
      const res = await apiFetch(`/api/mentor/conversations`, {}, getToken);
      const data = await res.json();
      if (data.success && data.conversations) {
        setConversations(data.conversations);
        if (data.conversations.length > 0 && !currentId) {
          loadConversation(data.conversations[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadConversation = async (id) => {
    setCurrentId(id);
    try {
      const res = await apiFetch(`/api/mentor/conversations/${id}`, {}, getToken);
      const data = await res.json();
      if (data.success && data.conversation) {
        setMessages(data.conversation.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!authLoading) fetchConversations();
  }, [user?.clerkId, authLoading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setLoading(true);

    // Optimistic user message
    setMessages(prev => [...prev, { sender: 'user', text: userMsg, timestamp: new Date() }]);

    try {
      const res = await apiFetch(`/api/mentor/message`, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: currentId,
          messageText: userMsg
        })
      }, getToken);

      const data = await res.json();
      if (data.success) {
        if (!currentId) setCurrentId(data.conversationId);
        setMessages(prev => [...prev, { sender: 'mentor', text: data.reply, timestamp: new Date() }]);
        fetchConversations();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setCurrentId(null);
    setMessages([
      {
        sender: 'mentor',
        text: "Hello! I'm your AI Software Career Mentor. Ask me anything about Data Structures & Algorithms, code architecture, interview tactics, or system design.",
        timestamp: new Date()
      }
    ]);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white flex items-center gap-3">
          <Bot className="w-8 h-8 text-brand-primary" />
          AI Personal Mentor & Doubt Solver
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Receive 24/7 technical guidance, algorithm breakdowns, and career feedback powered by Groq AI.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[650px]">
        {/* Sidebar Chat List */}
        <div className="lg:col-span-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <button
              onClick={startNewChat}
              className="w-full py-2.5 px-4 bg-brand-primary text-white rounded-lg text-sm font-semibold hover:bg-brand-primary/90 transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              New Conversation
            </button>

            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mt-4 mb-2">
              Recent Conversations
            </h3>

            <div className="space-y-1 overflow-y-auto max-h-[480px]">
              {conversations.map(conv => (
                <button
                  key={conv._id}
                  onClick={() => loadConversation(conv._id)}
                  className={`w-full p-2.5 rounded-lg text-left text-xs flex items-center gap-2 transition ${
                    currentId === conv._id
                      ? 'bg-brand-primary/10 text-brand-primary font-bold'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{conv.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between overflow-hidden">
          {/* Messages list */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-400 pt-20">
                <Bot className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Start your technical conversation with NexxMentor!</p>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.sender === 'mentor' && (
                    <div className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}

                  <div
                    className={`p-4 rounded-xl max-w-[80%] text-sm leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-brand-primary text-white rounded-tr-none'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-tl-none font-mono text-xs whitespace-pre-wrap'
                    }`}
                  >
                    {m.text}
                  </div>

                  {m.sender === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-700 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or paste code (e.g. explain time complexity of QuickSort)..."
              className="flex-1 px-4 py-2.5 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm focus:ring-2 focus:ring-brand-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-2.5 bg-brand-primary text-white rounded-lg font-semibold hover:bg-brand-primary/90 transition flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
