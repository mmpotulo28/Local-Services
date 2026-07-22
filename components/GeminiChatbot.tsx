import React, { useState, useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function GeminiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: 'Hello! I am your AI assistant. I can help you find verified services, explain the FICA process, or analyze service quotes.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, history: messages })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }
      
      setMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'model', text: error.message || 'Sorry, I encountered an error. Please try again.' }]);
    }
    setIsLoading(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="absolute bottom-6 right-6 w-12 h-12 rounded-full bg-[var(--zinc-900)] text-white flex items-center justify-center shadow-lg hover:bg-gray-800 transition-transform hover:scale-105 z-40"
      >
        <Sparkles className="w-5 h-5" />
      </button>

      {isOpen && (
        <div className="absolute inset-0 md:inset-auto md:bottom-20 md:right-6 md:w-96 md:h-[500px] md:rounded-[20px] md:border md:border-[var(--border)] z-50 bg-[var(--bg)] flex flex-col animate-in slide-in-from-bottom-8 duration-300 shadow-2xl overflow-hidden">
          <div className="px-4 pt-6 pb-3 border-b border-[var(--border)] bg-[var(--card)] flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--emerald)]" />
              <div>
                <h3 className="font-[800] text-[14px] m-0 text-[var(--zinc-900)]">Marketplace Intelligence</h3>
                <p className="text-[10px] text-[var(--zinc-500)] m-0">Powered by Gemini</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 -mr-1 rounded-full text-[var(--zinc-500)]">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[var(--bg)]">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-[12px] px-3 py-2 text-[12px] leading-relaxed shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-[var(--zinc-900)] text-white rounded-br-sm' 
                    : 'bg-white border border-[var(--border)] text-[var(--zinc-900)] rounded-bl-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-[var(--border)] rounded-[12px] rounded-bl-sm px-3 py-2 shadow-sm flex items-center gap-1">
                  <div className="w-1 h-1 rounded-full bg-[var(--zinc-400)] animate-bounce" />
                  <div className="w-1 h-1 rounded-full bg-[var(--zinc-400)] animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-1 h-1 rounded-full bg-[var(--zinc-400)] animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask anything..."
                className="flex-1 bg-[#F4F4F5] border-transparent rounded-full py-2.5 px-4 text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--emerald)] transition-all text-[var(--zinc-900)]"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="w-9 h-9 rounded-full bg-[var(--emerald)] text-white flex items-center justify-center disabled:opacity-50 transition-colors flex-shrink-0 shadow-sm"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
