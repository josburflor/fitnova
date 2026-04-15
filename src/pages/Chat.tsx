import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Brain, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { getGeminiResponse } from '../services/geminiService';
import { auth, db, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: any;
}

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}/messages`;
    const q = query(collection(db, path), orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      
      if (msgs.length === 0) {
        // Add welcome message if history is empty
        const welcomeMsg = {
          role: 'assistant' as const,
          content: `¡Hola ${auth.currentUser?.displayName?.split(' ')[0] || 'Atleta'}! Soy tu AI Coach. ¿En qué puedo ayudarte hoy? Podemos planificar tu entrenamiento, revisar tu dieta o simplemente motivarte.`,
          timestamp: serverTimestamp()
        };
        addDoc(collection(db, path), welcomeMsg).catch(err => 
          handleFirestoreError(err, OperationType.CREATE, path)
        );
      } else {
        setMessages(msgs);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !auth.currentUser) return;

    const userContent = input;
    setInput('');
    setIsTyping(true);

    const path = `users/${auth.currentUser.uid}/messages`;

    try {
      // 1. Save user message
      await addDoc(collection(db, path), {
        role: 'user',
        content: userContent,
        timestamp: serverTimestamp(),
      });

      // 2. Get AI response
      const history = messages.map(msg => ({
        role: msg.role === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: msg.content }]
      }));

      const aiResponse = await getGeminiResponse(userContent, history);

      // 3. Save AI message
      await addDoc(collection(db, path), {
        role: 'assistant',
        content: aiResponse,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            AI Coach <Sparkles className="text-brand-primary w-6 h-6" />
          </h1>
          <p className="text-gray-400 mt-1">Tu entrenador personal inteligente disponible 24/7.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {[Brain, Zap, Sparkles].map((Icon, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-brand-accent border border-white/10 flex items-center justify-center">
                <Icon className="w-4 h-4 text-brand-primary" />
              </div>
            ))}
          </div>
          <span className="text-xs font-medium text-gray-400 ml-2">Powered by Gemini</span>
        </div>
      </div>

      <div className="flex-1 glass-card flex flex-col min-h-0 overflow-hidden relative">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none"></div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={cn(
                  "flex gap-4 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  msg.role === 'user' ? "bg-brand-primary" : "bg-brand-accent border border-white/10"
                )}>
                  {msg.role === 'user' ? <User className="text-black w-5 h-5" /> : <Bot className="text-brand-primary w-5 h-5" />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-brand-primary text-black font-medium" 
                    : "bg-white/5 border border-white/10 text-gray-200"
                )}>
                  {msg.content}
                  <div className={cn(
                    "text-[10px] mt-2 opacity-50",
                    msg.role === 'user' ? "text-black" : "text-gray-400"
                  )}>
                    {typeof msg.timestamp?.toDate === 'function' 
                      ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                      : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {isTyping && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-accent border border-white/10 flex items-center justify-center">
                <Bot className="text-brand-primary w-5 h-5" />
              </div>
              <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex gap-1">
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-white/10 bg-black/20 backdrop-blur-sm">
          <div className="relative flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Pregúntale algo a tu coach..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl py-4 pl-6 pr-14 focus:outline-none focus:border-brand-primary/50 transition-all"
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-2.5 bg-brand-primary text-black rounded-lg hover:bg-brand-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-center text-gray-500 mt-4">
            El AI Coach puede cometer errores. Considera consultar con un profesional para planes de salud específicos.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Chat;
