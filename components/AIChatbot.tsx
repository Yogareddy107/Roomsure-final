
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { geminiService } from '../services/geminiService';
import { DUMMY_LISTINGS } from '../constants';

const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const [messages, setMessages] = useState<{role: 'user' | 'bot', content: string}[]>([
    { role: 'bot', content: 'Hi! I am your RoomSure assistant. How can I help you find the best PG today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeListing = useMemo(() => {
    const match = location.pathname.match(/\/listing\/([^/]+)/);
    return match ? DUMMY_LISTINGS.find(l => l.id === match[1]) : null;
  }, [location.pathname]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const response = await geminiService.getChatbotResponse(userMsg, activeListing ? JSON.stringify(activeListing) : undefined);
      setMessages(prev => [...prev, { role: 'bot', content: response || 'Sorry, I am having trouble connecting right now.' }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', content: 'Connection error. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {isOpen ? (
        <div className="bg-[#0f0f0f] rounded-xl border border-white/10 w-80 sm:w-96 h-[500px] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded bg-orange-600 flex items-center justify-center"><i className="fas fa-brain text-white text-xs"></i></div>
              <div><span className="text-[10px] font-black text-white uppercase tracking-widest block">AI Assistant</span><span className="text-[8px] text-orange-500 font-bold uppercase animate-pulse">Online</span></div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white"><i className="fas fa-times"></i></button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-black/40">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 text-[11px] leading-relaxed tracking-wide ${m.role === 'user' ? 'bg-orange-600 text-white rounded shadow-sm font-bold' : 'bg-white/5 text-gray-300 rounded border border-white/5 italic'}`}>{m.content}</div>
              </div>
            ))}
            {loading && <div className="text-[8px] text-orange-500 font-black animate-pulse uppercase tracking-[0.2em]">Thinking...</div>}
          </div>
          <div className="p-3 border-t border-white/10 bg-black flex space-x-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask something..." className="flex-1 bg-white/5 border border-white/10 rounded px-4 py-2.5 text-[10px] text-white focus:outline-none focus:border-orange-600 transition-all uppercase tracking-widest" />
            <button onClick={handleSend} className="bg-orange-600 text-white w-10 rounded flex items-center justify-center hover:bg-orange-700 transition-all"><i className="fas fa-chevron-right text-xs"></i></button>
          </div>
        </div>
      ) : (<button onClick={() => setIsOpen(true)} className="w-14 h-14 rounded-lg bg-orange-600 flex items-center justify-center shadow-lg hover:scale-105 transition-all group"><i className="fas fa-robot text-xl text-white"></i></button>)}
    </div>
  );
};

export default AIChatbot;
