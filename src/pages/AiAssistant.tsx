import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, User, Bot, GraduationCap, ChevronLeft, Info, Trash2, Plus, MessageSquare, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

const INITIAL_MESSAGE: Message = { 
  role: 'assistant', 
  content: 'السلام عليكم. أنا مساعدك الديني الذكي. كيف يمكنني مساعدتك في فهم أمور دينك اليوم؟' 
};

export default function AiAssistant() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('yaqeen_conversations');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse conversations', e);
      }
    }
    const initialId = Date.now().toString();
    return [{
      id: initialId,
      title: 'محادثة جديدة',
      messages: [INITIAL_MESSAGE],
      updatedAt: Date.now()
    }];
  });

  const [currentId, setCurrentId] = useState<string>(() => {
    return conversations[0]?.id || Date.now().toString();
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const currentConversation = conversations.find(c => c.id === currentId) || conversations[0];
  const messages = currentConversation?.messages || [INITIAL_MESSAGE];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    localStorage.setItem('yaqeen_conversations', JSON.stringify(conversations));
  }, [conversations]);

  const startNewChat = () => {
    const newId = Date.now().toString();
    const newChat: Conversation = {
      id: newId,
      title: 'محادثة جديدة',
      messages: [INITIAL_MESSAGE],
      updatedAt: Date.now()
    };
    setConversations(prev => [newChat, ...prev]);
    setCurrentId(newId);
    setSidebarOpen(false);
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      // Reset after 3 seconds if not confirmed
      setTimeout(() => setConfirmDeleteId(prev => prev === id ? null : prev), 3000);
      return;
    }

    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (filtered.length === 0) {
        const newId = Date.now().toString();
        setCurrentId(newId);
        return [{
          id: newId,
          title: 'محادثة جديدة',
          messages: [INITIAL_MESSAGE],
          updatedAt: Date.now()
        }];
      }
      
      if (currentId === id) {
        setCurrentId(filtered[0].id);
      }
      
      return filtered;
    });
    setConfirmDeleteId(null);
  };

  const clearCurrentChat = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    
    setConversations(prev => prev.map(c => 
      c.id === currentId 
        ? { ...c, messages: [INITIAL_MESSAGE], updatedAt: Date.now() } 
        : c
    ));
    setConfirmClear(false);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    
    const updatedMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    
    setConversations(prev => prev.map(c => {
      if (c.id === currentId) {
        // Update title from first user message if it's still default
        const newTitle = c.title === 'محادثة جديدة' ? userMessage.slice(0, 30) + (userMessage.length > 30 ? '...' : '') : c.title;
        return { ...c, messages: updatedMessages, title: newTitle, updatedAt: Date.now() };
      }
      return c;
    }));

    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, history })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch AI response');
      }

      const data = await response.json();
      const aiResponse = data.text || "عذراً، حدث خطأ في معالجة طلبك.";
      
      setConversations(prev => prev.map(c => 
        c.id === currentId 
          ? { ...c, messages: [...updatedMessages, { role: 'assistant', content: aiResponse }], updatedAt: Date.now() } 
          : c
      ));
    } catch (error: any) {
      console.error(error);
      setConversations(prev => prev.map(c => 
        c.id === currentId 
          ? { ...c, messages: [...updatedMessages, { role: 'assistant', content: `⚠️ ${error.message || 'واجهت مشكلة في الاتصال.'}` }], updatedAt: Date.now() } 
          : c
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] relative overflow-hidden bg-brand-bg rounded-3xl">
      {/* Sidebar / Conversations Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-72 h-full bg-white border-brand-border border-l z-50 shadow-2xl flex flex-col"
            >
              <div className="p-4 border-b border-brand-border flex items-center justify-between">
                <h2 className="font-bold text-brand-primary flex items-center gap-2">
                  <MessageSquare size={18} />
                  سجل المحادثات
                </h2>
                <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-brand-card rounded-full text-brand-primary/60">
                  <X size={20} />
                </button>
              </div>

              <div className="p-4">
                <button 
                  onClick={startNewChat}
                  className="flex items-center justify-center gap-2 w-full p-3 bg-brand-primary text-brand-accent rounded-xl font-bold text-sm mb-4 shadow-md hover:translate-y-[-2px] active:translate-y-0 transition-all"
                >
                  <Plus size={18} />
                  محادثة جديدة
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2 custom-scrollbar">
                {conversations.map(conv => (
                  <div
                    key={conv.id}
                    onClick={() => {
                      setCurrentId(conv.id);
                      setSidebarOpen(false);
                    }}
                    className={cn(
                      "group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border",
                      currentId === conv.id 
                        ? "bg-brand-primary/5 border-brand-primary text-brand-primary" 
                        : "bg-transparent border-transparent hover:bg-brand-card text-brand-primary/60"
                    )}
                  >
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                      <MessageSquare size={16} className="shrink-0" />
                      <span className="text-xs font-medium truncate">{conv.title}</span>
                    </div>
                    <button
                      onClick={(e) => deleteConversation(conv.id, e)}
                      className={cn(
                        "opacity-0 group-hover:opacity-100 p-2 rounded-lg transition-all flex items-center gap-1",
                        confirmDeleteId === conv.id ? "bg-red-500 text-white opacity-100" : "hover:bg-red-50 hover:text-red-500"
                      )}
                    >
                      {confirmDeleteId === conv.id ? <span className="text-[10px] font-bold">تأكيد؟</span> : <Trash2 size={14} />}
                    </button>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col min-w-0 h-full"
      >
        <header className="flex flex-col gap-3 p-4 border-b border-brand-border bg-white/80 backdrop-blur-md">
          {/* Top Row: Main Controls Centered */}
          <div className="flex items-center justify-between w-full relative">
              <button onClick={() => navigate(-1)} className="p-2 bg-brand-card rounded-full text-brand-primary z-10">
                  <ChevronLeft size={20} />
              </button>

              <div className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2 z-0">
                  <button 
                      onClick={startNewChat}
                      className="px-3 py-2 bg-brand-primary text-brand-accent rounded-xl flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-sm text-xs font-bold"
                      title="محادثة جديدة"
                  >
                      <Plus size={16} />
                      <span className="hidden sm:inline">جديد</span>
                  </button>
                  
                  <button 
                      onClick={() => setSidebarOpen(true)}
                      className="px-3 py-2 bg-brand-card rounded-xl text-brand-primary border border-brand-border flex items-center gap-2 hover:bg-brand-primary/5 transition-all relative text-xs font-bold"
                      title="سجل المحادثات"
                  >
                      <MessageSquare size={16} />
                      <span className="hidden sm:inline">السجل</span>
                      {conversations.length > 1 && (
                        <span className="bg-brand-accent text-brand-primary text-[10px] px-1.5 rounded-full border border-white">
                          {conversations.length}
                        </span>
                      )}
                  </button>
              </div>

              <button 
                  onClick={clearCurrentChat}
                  className={cn(
                    "p-2 rounded-full transition-all border z-10 flex items-center gap-2 px-3",
                    confirmClear ? "bg-red-500 border-red-500 text-white" : "bg-brand-card text-red-500/60 border-brand-border hover:text-red-500"
                  )}
                  title="مسح محتوى المحادثة"
              >
                  {confirmClear && <span className="text-[10px] font-bold">تأكيد المسح؟</span>}
                  <Trash2 size={18} />
              </button>
          </div>

          {/* Bottom Row: Title Centered */}
          <div className="flex flex-col items-center text-center px-4">
              <h1 className="text-sm lg:text-base font-bold flex items-center gap-1.5 max-w-full">
                  <Sparkles size={16} className="text-brand-accent shrink-0" />
                  <span className="truncate">{currentConversation?.title}</span>
              </h1>
              <p className="text-[9px] text-brand-primary/40 font-bold uppercase tracking-widest leading-none mt-1">Islamic Assistant — يقين</p>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 p-4 custom-scrollbar">
          {messages.map((msg, idx) => (
            <motion.div
              key={`${currentId}-${idx}`}
              initial={{ opacity: 0, scale: 0.95, x: msg.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              className={cn(
                "flex items-start gap-3",
                msg.role === 'user' ? "flex-row" : "flex-row-reverse"
              )}
            >
              <div className={cn(
                  "p-2 rounded-xl border shadow-sm shrink-0",
                  msg.role === 'user' ? "bg-white border-brand-border text-brand-primary" : "bg-brand-primary border-brand-primary text-brand-accent"
              )}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={cn(
                "p-3 lg:p-4 rounded-2xl lg:rounded-3xl text-xs lg:text-sm leading-relaxed shadow-sm max-w-[85%]",
                msg.role === 'user' 
                  ? "bg-white border border-brand-border text-brand-primary rounded-tr-none" 
                  : "bg-brand-card border border-brand-border text-brand-primary rounded-tl-none"
              )}>
                {msg.content}
              </div>
            </motion.div>
          ))}
          {isLoading && (
              <div className="flex items-center gap-2 text-brand-primary/40 px-4">
                  <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest">Thinking...</span>
              </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white/50 backdrop-blur-md border-t border-brand-border">
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="اسأل عن أي مسألة دينية..."
              className="w-full bg-white border border-brand-border rounded-full py-3 lg:py-4 pr-12 pl-6 text-xs lg:text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all shadow-lg"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-brand-primary text-brand-accent rounded-full disabled:opacity-50 transition-all hover:scale-105 active:scale-95"
            >
              <Send size={18} className="rotate-180" />
            </button>
          </div>
          <p className="text-[8px] lg:text-[9px] text-center mt-3 text-brand-primary/30 uppercase font-bold tracking-widest flex items-center justify-center gap-1">
            <Info size={10} />
            هذه إجابات ذكاء اصطناعي، يرجى مراجعة المصادر الموثوقة
          </p>
        </div>
      </motion.div>
    </div>
  );
}
