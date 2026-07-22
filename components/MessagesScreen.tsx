import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/lib/store';
import { ChevronLeft, Send, MessageSquare, Plus, Loader2 } from 'lucide-react';

interface Space {
  name: string;
  displayName: string;
  spaceType: string;
}

interface Message {
  name: string;
  sender: {
    displayName: string;
    avatarUrl: string;
  };
  createTime: string;
  text: string;
}

export default function MessagesScreen({ onBack }: { onBack: () => void }) {
  const { user, accessToken, setShowUpgradeModal } = useAuthStore();
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [activeSpace, setActiveSpace] = useState<Space | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchSpaces = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('https://chat.googleapis.com/v1/spaces', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.spaces) {
        setSpaces(data.spaces);
      }
    } catch (error) {
      console.error('Failed to fetch spaces', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const fetchMessages = useCallback(async (spaceName: string) => {
    try {
      setLoading(true);
      const res = await fetch(`https://chat.googleapis.com/v1/${spaceName}/messages`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to fetch messages', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (accessToken) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchSpaces();
    }
  }, [accessToken, fetchSpaces]);

  useEffect(() => {
    if (activeSpace) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchMessages(activeSpace.name);
    }
  }, [activeSpace, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeSpace) return;
    setErrorMsg(null);
    const textToSend = newMessage;
    setNewMessage('');
    try {
      setSending(true);
      const res = await fetch(`https://chat.googleapis.com/v1/${activeSpace.name}/messages?messageReplyOption=REPLY_MESSAGE_FALLBACK_TO_NEW_THREAD`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: textToSend,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        console.error('Google Chat API error:', data);
        setErrorMsg(data?.error?.message || 'Failed to send message. Please ensure the Chat space allows messages.');
        setNewMessage(textToSend); // Restore user's typed message
        return;
      }
      setMessages(prev => [...prev, data]);
    } catch (error: any) {
      console.error('Failed to send message', error);
      setErrorMsg(error?.message || 'Network error occurred. Failed to send message.');
      setNewMessage(textToSend); // Restore user's typed message
    } finally {
      setSending(false);
    }
  };

  const createDemoSpace = async () => {
    try {
      setLoading(true);
      const res = await fetch('https://chat.googleapis.com/v1/spaces', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          spaceType: 'SPACE',
          displayName: 'Transaction Chat - ' + Math.floor(Math.random() * 1000),
        }),
      });
      const space = await res.json();
      setSpaces(prev => [space, ...prev]);
      setActiveSpace(space);
    } catch (error) {
      console.error('Failed to create space', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !accessToken) {
    return (
      <div className="flex-1 bg-[var(--bg)] flex flex-col items-center justify-center p-6 text-center relative z-10">
        <MessageSquare className="w-12 h-12 text-[var(--zinc-300)] mb-4" />
        <h2 className="text-[18px] font-[800] text-[var(--zinc-900)] mb-2">Account Required</h2>
        <p className="text-[14px] text-[var(--zinc-500)] mb-6">Please link a Google account to view your messages and chat with providers.</p>
        <button 
          onClick={() => setShowUpgradeModal(true)}
          className="bg-zinc-900 text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-zinc-800 transition-colors"
        >
          Link Account
        </button>
      </div>
    );
  }

  if (activeSpace) {
    return (
      <div className="flex-1 bg-[var(--bg)] flex flex-col h-full overflow-hidden">
        <div className="bg-white px-5 py-4 border-b border-[var(--border)] flex items-center shadow-sm z-10 flex-shrink-0">
          <button onClick={() => setActiveSpace(null)} className="p-2 -ml-2 mr-2 bg-[var(--bg)] rounded-full text-[var(--zinc-500)]">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="text-[16px] font-[800] text-[var(--zinc-900)] leading-tight">{activeSpace.displayName || 'Unnamed Space'}</h2>
            <p className="text-[12px] font-[500] text-[var(--zinc-500)]">{activeSpace.spaceType}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 pb-32 flex flex-col gap-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--zinc-400)]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-10 text-[var(--zinc-500)] text-[13px]">
              No messages yet. Send a message to start the conversation!
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isMe = msg.sender?.displayName === user.displayName;
              return (
                <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-[16px] px-4 py-2.5 ${isMe ? 'bg-[var(--emerald)] text-white rounded-br-sm' : 'bg-white border border-[var(--border)] text-[var(--zinc-800)] rounded-bl-sm'}`}>
                    {!isMe && <div className="text-[10px] font-[700] mb-0.5 opacity-60">{msg.sender?.displayName}</div>}
                    <div className="text-[14px] leading-snug">{msg.text}</div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="absolute bottom-[80px] left-0 right-0 bg-white border-t border-[var(--border)] p-4 flex flex-col gap-2">
          {errorMsg && (
            <div className="bg-rose-50 text-rose-600 text-[11px] px-3.5 py-2.5 rounded-xl flex items-center justify-between border border-rose-100/50">
              <span className="flex-1 pr-4">{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-600 font-[700] text-[13px] px-1.5">✕</button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 bg-[var(--bg)] border-none rounded-full px-4 py-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-[var(--emerald)]/20 text-[var(--zinc-900)] placeholder:text-[var(--zinc-400)]"
            />
            <button 
              onClick={sendMessage}
              disabled={!newMessage.trim() || sending}
              className="w-11 h-11 bg-[var(--emerald)] text-white rounded-full flex items-center justify-center disabled:opacity-50 transition-colors flex-shrink-0"
            >
              {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-[-2px]" />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[var(--bg)] flex flex-col h-full">
      <div className="px-5 pt-8 pb-4 bg-white border-b border-[var(--border)] flex justify-between items-center shadow-sm flex-shrink-0">
        <div>
          <h1 className="text-[24px] font-[800] text-[var(--zinc-900)] tracking-tight">Messages</h1>
          <p className="text-[13px] font-[500] text-[var(--zinc-500)] mt-0.5">Google Chat Integration</p>
        </div>
        <button onClick={createDemoSpace} className="w-10 h-10 bg-[var(--emerald)]/10 text-[var(--emerald)] rounded-full flex items-center justify-center">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 pb-32">
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--zinc-400)]" />
          </div>
        ) : spaces.length === 0 ? (
          <div className="text-center py-10 bg-white border border-[var(--border)] rounded-[16px]">
            <MessageSquare className="w-10 h-10 text-[var(--zinc-300)] mx-auto mb-3" />
            <h3 className="text-[15px] font-[700] text-[var(--zinc-800)] mb-1">No Conversations</h3>
            <p className="text-[13px] text-[var(--zinc-500)] mb-4 px-6">You don&apos;t have any active chats yet.</p>
            <button onClick={createDemoSpace} className="bg-[var(--emerald)] text-white text-[13px] font-[700] px-5 py-2 rounded-full">
              Start a Chat
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {spaces.map(space => (
              <button 
                key={space.name}
                onClick={() => setActiveSpace(space)}
                className="bg-white p-4 rounded-[16px] border border-[var(--border)] shadow-sm flex items-center gap-4 text-left"
              >
                <div className="w-12 h-12 rounded-full bg-[var(--emerald)]/10 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-6 h-6 text-[var(--emerald)]" />
                </div>
                <div className="flex-1 overflow-hidden">
                  <h3 className="text-[15px] font-[700] text-[var(--zinc-900)] truncate mb-1">
                    {space.displayName || 'Unnamed Space'}
                  </h3>
                  <p className="text-[13px] text-[var(--zinc-500)]">Tap to view messages</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
