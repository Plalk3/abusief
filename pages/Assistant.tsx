import React, { useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { Button, Card } from '../components/UI';
import { geminiService } from '../services/gemini';

export const Assistant = () => {
  const [messages, setMessages] = useState<{role: 'user'|'ai', content: string}[]>([
    {role: 'ai', content: "مرحباً! أنا مساعدك الذكي لمتجر البصريات. اسألني عن أداء المبيعات، مستويات المخزون، أو أفضل الإطارات مبيعاً."}
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, {role: 'user', content: userMsg}]);
    setLoading(true);

    const response = await geminiService.askAssistant(userMsg);

    setMessages(prev => [...prev, {role: 'ai', content: response}]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-600" />
          المساعد الذكي
        </h1>
        <p className="text-slate-500">رؤى مدعومة بالذكاء الاصطناعي لعملك</p>
      </div>

      <Card className="flex-1 flex flex-col min-h-0 bg-white shadow-lg border border-blue-100">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-bl-none' 
                  : 'bg-slate-100 text-slate-800 rounded-br-none'
              }`}>
                <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                    {msg.role === 'ai' ? <Bot size={12}/> : <span className="font-bold">أنت</span>}
                    {msg.role === 'ai' && "المساعد"}
                </div>
                <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                  {msg.content}
                </p>
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="bg-slate-50 text-slate-500 rounded-2xl rounded-br-none px-5 py-3 flex items-center gap-2">
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}/>
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}/>
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}/>
               </div>
             </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-3">
          <input
            type="text"
            className="flex-1 px-4 py-3 bg-slate-50 text-slate-900 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="اسأل عن المبيعات، المخزون، أو الأرباح..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" disabled={loading || !input.trim()} className="px-6">
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </Card>
      
      {!process.env.API_KEY && (
          <p className="text-center text-xs text-red-400 mt-2">
            تحذير: مفتاح API مفقود. ميزات الذكاء الاصطناعي ستكون معطلة.
          </p>
      )}
    </div>
  );
};