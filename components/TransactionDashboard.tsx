import React, { useState, useEffect } from 'react';
import { db, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from '@/lib/firebase';
import { useAuthStore } from '@/lib/store';
import { ChevronLeft, Calendar, Mail, Send } from 'lucide-react';

interface Props {
  transactionId: string;
  onBack: () => void;
}

export default function TransactionDashboard({ transactionId, onBack }: Props) {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    const qMessages = query(collection(db, 'transactions', transactionId, 'messages'), orderBy('createdAt', 'asc'));
    const unsubscribeMessages = onSnapshot(qMessages, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qLogs = query(collection(db, 'transactions', transactionId, 'logs'), orderBy('createdAt', 'asc'));
    const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeMessages();
      unsubscribeLogs();
    };
  }, [transactionId]);

  const sendMessage = async () => {
    if (!input.trim() || !user) return;
    const text = input;
    setInput('');
    try {
      await addDoc(collection(db, 'transactions', transactionId, 'messages'), {
        text,
        senderId: user.uid,
        senderName: user.displayName || 'Client',
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="absolute inset-0 z-[60] bg-[var(--bg)] flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-300">
      <div className="px-4 pt-6 pb-3 border-b border-[var(--border)] bg-[var(--card)] flex-shrink-0 flex items-center gap-3 shadow-sm z-10">
        <button onClick={onBack} className="p-1 -ml-1 text-[var(--zinc-900)]">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <div className="text-[10px] font-[700] text-[var(--emerald)] mb-0.5 uppercase tracking-wide">ACTIVE TRANSACTION</div>
          <h1 className="text-[16px] font-[800] m-0 text-[var(--zinc-900)]">Transaction #{transactionId.slice(0, 5).toUpperCase()}</h1>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto">
        <div className="p-3">
          <div className="bg-white border border-[var(--border)] rounded-[12px] p-3 shadow-sm">
            <p className="text-[10px] font-[800] m-0 mb-2 text-[var(--zinc-500)] tracking-wide">TRANSACTION LOG (SYNCED)</p>
            
            <div className="flex gap-2 mb-4">
              <div className="bg-[#F1F5F9] px-2.5 py-1.5 rounded-[6px] text-[10px] font-[600] text-[var(--zinc-900)] flex items-center gap-1.5">
                <Calendar className="w-3 h-3 text-blue-500" /> Workspace
              </div>
              <div className="bg-[#F1F5F9] px-2.5 py-1.5 rounded-[6px] text-[10px] font-[600] text-[var(--zinc-900)] flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-red-500" /> Notified
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {logs.map((log) => (
                <div key={log.id} className="text-[11px] font-[500] text-[var(--zinc-900)] flex items-center gap-2">
                  <div className="w-[6px] h-[6px] bg-[var(--emerald)] rounded-full"></div>
                  {log.text}
                </div>
              ))}
              <div className="text-[11px] font-[500] text-[var(--zinc-900)] flex items-center gap-2 opacity-30">
                <div className="w-[6px] h-[6px] bg-[var(--zinc-900)] rounded-full"></div>
                Execution On-Site
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col mt-2 border-t border-[var(--border)] bg-[var(--bg)]">
          <div className="px-4 py-2 bg-white/50 backdrop-blur-sm border-b border-[var(--border)] sticky top-0 z-10 flex items-center gap-2">
            <span className="text-[10px] font-[700] text-[var(--zinc-500)] tracking-wide">SECURE COMM CHANNEL</span>
          </div>
          
          <div className="flex-1 p-3 space-y-3 overflow-y-auto">
            {messages.map((msg) => {
              const isMe = msg.senderId === user?.uid;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-[12px] px-3 py-2 text-[12px] shadow-sm leading-relaxed ${
                    isMe 
                      ? 'bg-[var(--zinc-900)] text-white rounded-br-sm' 
                      : 'bg-white border border-[var(--border)] text-[var(--zinc-900)] rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="p-3 bg-white border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Message operator..."
                className="flex-1 bg-[#F4F4F5] border-transparent rounded-full py-2.5 px-4 text-[12px] focus:outline-none focus:ring-1 focus:ring-[var(--zinc-400)] transition-all text-[var(--zinc-900)]"
              />
              <button 
                onClick={sendMessage}
                className="w-9 h-9 rounded-full bg-[var(--zinc-900)] text-white flex items-center justify-center hover:bg-gray-800 transition-colors flex-shrink-0"
              >
                <Send className="w-4 h-4 ml-[-2px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
