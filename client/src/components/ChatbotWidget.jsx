import React, { useState, useEffect, useRef } from 'react';

// ─── Simple markdown-like renderer for bot messages ─────────────────────────
function renderMarkdown(text) {
  if (!text) return '';
  return text
    // Bold
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Code blocks (inline)
    .replace(/`([^`]+)`/g, '<code style="background:rgba(139,92,246,0.15);padding:1px 6px;border-radius:4px;font-family:monospace;font-size:0.85em;">$1</code>')
    // Table rows (simple)
    .replace(/\|(.+)\|/g, (match, content) => {
      const cells = content.split('|').map(c => c.trim());
      const isHeader = cells.some(c => c.startsWith('---'));
      if (isHeader) return '';
      return `<div style="display:flex;gap:8px;font-size:0.82em;font-family:monospace;">${cells.map(c => `<span style="flex:1;padding:2px 6px;background:rgba(255,255,255,0.04);border-radius:4px;">${c}</span>`).join('')}</div>`;
    })
    // Bullet points
    .replace(/^- (.+)$/gm, '<div style="display:flex;gap:8px;margin:2px 0;"><span style="color:hsl(263,90%,70%)">▸</span><span>$1</span></div>')
    // Numbered list
    .replace(/^\d+\. (.+)$/gm, '<div style="display:flex;gap:8px;margin:2px 0;"><span style="color:hsl(180,100%,48%)">›</span><span>$1</span></div>')
    // Newlines
    .replace(/\n/g, '<br/>');
}

// ─── Suggested Quick Replies ─────────────────────────────────────────────────
const QUICK_REPLIES = [
  { label: '📦 Shipping Info', text: 'How long does shipping take?' },
  { label: '👗 Size Guide', text: 'Can you show me the size guide?' },
  { label: '↩️ Returns', text: 'What is your return policy?' },
  { label: '🎨 Our Artists', text: 'Tell me about your artists' },
  { label: '💳 Payment', text: 'What payment methods do you accept?' },
  { label: '🎁 Discounts', text: 'Are there any discount codes?' },
];

// ─── Chat Bubble Component ───────────────────────────────────────────────────
function ChatBubble({ msg }) {
  const isBot = msg.role === 'bot';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isBot ? 'flex-start' : 'flex-end',
      marginBottom: '12px',
      animation: 'chatBubbleIn 0.3s cubic-bezier(0.16,1,0.3,1)',
    }}>
      {isBot && (
        <div style={{
          width: '30px', height: '30px', borderRadius: '50%',
          background: 'linear-gradient(135deg, hsl(263,90%,60%), hsl(180,100%,48%))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '14px', flexShrink: 0, marginRight: '8px',
          boxShadow: '0 0 12px rgba(139,92,246,0.4)',
          marginTop: '2px'
        }}>🤖</div>
      )}
      <div style={{
        maxWidth: '82%',
        padding: '10px 14px',
        borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        background: isBot
          ? 'rgba(139,92,246,0.08)'
          : 'linear-gradient(135deg, hsl(263,90%,55%), hsl(263,80%,42%))',
        border: isBot ? '1px solid rgba(139,92,246,0.2)' : 'none',
        color: 'hsl(210,40%,98%)',
        fontSize: '0.88rem',
        lineHeight: '1.65',
        boxShadow: isBot
          ? '0 2px 12px rgba(0,0,0,0.3)'
          : '0 4px 15px rgba(139,92,246,0.3)',
      }}>
        {isBot ? (
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
        ) : (
          msg.content
        )}
        <div style={{
          fontSize: '0.7rem',
          color: isBot ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.5)',
          marginTop: '4px',
          textAlign: 'right'
        }}>
          {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

// ─── Typing Indicator ────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
      <div style={{
        width: '30px', height: '30px', borderRadius: '50%',
        background: 'linear-gradient(135deg, hsl(263,90%,60%), hsl(180,100%,48%))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '14px', flexShrink: 0,
        boxShadow: '0 0 12px rgba(139,92,246,0.4)',
      }}>🤖</div>
      <div style={{
        padding: '10px 16px',
        background: 'rgba(139,92,246,0.08)',
        border: '1px solid rgba(139,92,246,0.2)',
        borderRadius: '4px 16px 16px 16px',
        display: 'flex', gap: '5px', alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: 'hsl(263,90%,70%)',
            animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}

// ─── Main Chatbot Widget ─────────────────────────────────────────────────────
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: "Hey there! 👋 I'm **Aria**, your personal style assistant at Apparel Artisan! I can help with products, shipping, sizing, returns, and more.\n\nWhat can I help you with today?",
      time: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen, isMinimized]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // Show unread badge after 3s if not opened
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isOpen) setHasUnread(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleOpen = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setHasUnread(false);
  };

  const sendMessage = async (text) => {
    const trimmed = (text || inputValue).trim();
    if (!trimmed || isLoading) return;

    const userMsg = { role: 'user', content: trimmed, time: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = await res.json();
      const botMsg = {
        role: 'bot',
        content: data.reply || "Sorry, I couldn't get a response. Please try again!",
        time: Date.now()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: "Oops! I'm having trouble connecting. Please try again in a moment! 🙏",
        time: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'bot',
      content: "Chat cleared! 🎨 How can I help you today?",
      time: Date.now()
    }]);
  };

  const chatWidth = isExpanded ? '440px' : '360px';
  const chatHeight = isExpanded ? '600px' : '500px';

  return (
    <>
      {/* ── Keyframe Styles ── */}
      <style>{`
        @keyframes chatBubbleIn {
          from { opacity: 0; transform: translateY(10px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes typingDot {
          0%, 80%, 100% { transform: scale(1); opacity: 0.5; }
          40%            { transform: scale(1.3); opacity: 1; }
        }
        @keyframes chatWidgetBounce {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.08); }
        }
        @keyframes chatPanelSlideIn {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes unreadPulse {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.2); }
        }
        @keyframes neonRingPulse {
          0%   { box-shadow: 0 0 0 0 rgba(139,92,246,0.7); }
          70%  { box-shadow: 0 0 0 12px rgba(139,92,246,0); }
          100% { box-shadow: 0 0 0 0 rgba(139,92,246,0); }
        }
        #chatbot-input-field::placeholder { color: rgba(255,255,255,0.3); }
        #chatbot-input-field:focus { outline: none; }
        .chat-quick-btn:hover {
          background: rgba(139,92,246,0.25) !important;
          border-color: hsl(263,90%,60%) !important;
          color: hsl(210,40%,98%) !important;
          transform: translateY(-1px);
        }
        .chat-send-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, hsl(263,90%,65%), hsl(263,80%,50%)) !important;
          transform: scale(1.08);
          box-shadow: 0 0 16px rgba(139,92,246,0.5) !important;
        }
        .chat-send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .chat-header-btn:hover { background: rgba(255,255,255,0.12) !important; }
        #chatbot-messages::-webkit-scrollbar { width: 4px; }
        #chatbot-messages::-webkit-scrollbar-track { background: transparent; }
        #chatbot-messages::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.3); border-radius: 2px; }
      `}</style>

      {/* ── Floating Toggle Button ── */}
      {!isOpen && (
        <button
          id="chatbot-toggle-btn"
          onClick={handleOpen}
          title="Chat with Aria"
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            width: '62px',
            height: '62px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, hsl(263,90%,58%), hsl(263,80%,42%))',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '26px',
            zIndex: 9999,
            boxShadow: '0 8px 32px rgba(139,92,246,0.45)',
            animation: 'chatWidgetBounce 3s ease-in-out infinite, neonRingPulse 2s ease-in-out infinite',
            transition: 'all 0.2s ease',
          }}
        >
          💬
          {hasUnread && (
            <div style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, hsl(328,100%,54%), hsl(328,100%,40%))',
              border: '2px solid hsl(224,25%,5%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '9px',
              fontWeight: 800,
              color: '#fff',
              animation: 'unreadPulse 1.5s ease-in-out infinite',
            }}>1</div>
          )}
        </button>
      )}

      {/* ── Chat Panel ── */}
      {isOpen && (
        <div
          id="chatbot-panel"
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            width: chatWidth,
            height: isMinimized ? '60px' : chatHeight,
            borderRadius: '20px',
            background: 'rgba(13, 9, 20, 0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(139,92,246,0.25)',
            boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,92,246,0.1), inset 0 1px 0 rgba(255,255,255,0.04)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            zIndex: 9999,
            animation: 'chatPanelSlideIn 0.35s cubic-bezier(0.16,1,0.3,1)',
            transition: 'width 0.3s ease, height 0.35s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          {/* ── Header ── */}
          <div style={{
            padding: '14px 16px',
            background: 'linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(0,240,255,0.05) 100%)',
            borderBottom: isMinimized ? 'none' : '1px solid rgba(139,92,246,0.15)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexShrink: 0,
            cursor: isMinimized ? 'pointer' : 'default',
          }}
          onClick={isMinimized ? () => setIsMinimized(false) : undefined}
          >
            {/* Avatar */}
            <div style={{
              width: '38px', height: '38px', borderRadius: '50%',
              background: 'linear-gradient(135deg, hsl(263,90%,60%), hsl(180,100%,48%))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', flexShrink: 0,
              boxShadow: '0 0 16px rgba(139,92,246,0.5)',
              position: 'relative',
            }}>
              🤖
              {/* Online dot */}
              <div style={{
                position: 'absolute', bottom: '1px', right: '1px',
                width: '10px', height: '10px', borderRadius: '50%',
                background: 'hsl(142,76%,36%)',
                border: '2px solid hsl(224,25%,5%)',
                boxShadow: '0 0 6px rgba(34,197,94,0.6)',
              }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: "'Outfit', sans-serif",
                fontWeight: 700,
                fontSize: '0.95rem',
                color: 'hsl(210,40%,98%)',
                letterSpacing: '-0.2px',
              }}>Aria</div>
              <div style={{ fontSize: '0.72rem', color: 'hsl(142,60%,50%)', fontWeight: 500 }}>
                ● Online · Apparel Artisan Assistant
              </div>
            </div>
            {/* Header Actions */}
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                className="chat-header-btn"
                onClick={() => setIsExpanded(e => !e)}
                title={isExpanded ? 'Shrink' : 'Expand'}
                style={{
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.5)', fontSize: '13px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >{isExpanded ? '⊡' : '⊞'}</button>
              <button
                className="chat-header-btn"
                onClick={clearChat}
                title="Clear chat"
                style={{
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.5)', fontSize: '13px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >🗑</button>
              <button
                className="chat-header-btn"
                onClick={() => setIsMinimized(m => !m)}
                title="Minimize"
                style={{
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.5)', fontSize: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >–</button>
              <button
                className="chat-header-btn"
                onClick={() => setIsOpen(false)}
                title="Close"
                style={{
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.5)', fontSize: '16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s ease',
                }}
              >✕</button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* ── Messages Area ── */}
              <div
                id="chatbot-messages"
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {messages.map((msg, i) => (
                  <ChatBubble key={i} msg={msg} />
                ))}
                {isLoading && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>

              {/* ── Quick Replies ── */}
              {messages.length <= 2 && !isLoading && (
                <div style={{
                  padding: '0 12px 8px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}>
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.label}
                      className="chat-quick-btn"
                      onClick={() => sendMessage(qr.text)}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '20px',
                        border: '1px solid rgba(139,92,246,0.2)',
                        background: 'rgba(139,92,246,0.08)',
                        color: 'hsl(215,20%,75%)',
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        whiteSpace: 'nowrap',
                      }}
                    >{qr.label}</button>
                  ))}
                </div>
              )}

              {/* ── Input Area ── */}
              <div style={{
                padding: '12px 14px',
                borderTop: '1px solid rgba(139,92,246,0.12)',
                background: 'rgba(9,6,14,0.5)',
                flexShrink: 0,
              }}>
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'center',
                  background: 'rgba(139,92,246,0.06)',
                  border: '1px solid rgba(139,92,246,0.2)',
                  borderRadius: '14px',
                  padding: '8px 12px',
                  transition: 'border-color 0.2s ease',
                }}>
                  <input
                    id="chatbot-input-field"
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask Aria anything..."
                    maxLength={500}
                    disabled={isLoading}
                    style={{
                      flex: 1,
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: 'hsl(210,40%,98%)',
                      fontSize: '0.88rem',
                      lineHeight: '1.5',
                    }}
                  />
                  <button
                    className="chat-send-btn"
                    onClick={() => sendMessage()}
                    disabled={isLoading || !inputValue.trim()}
                    id="chatbot-send-btn"
                    title="Send message"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '10px',
                      background: 'linear-gradient(135deg, hsl(263,90%,58%), hsl(263,80%,42%))',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '15px',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 12px rgba(139,92,246,0.3)',
                    }}
                  >
                    {isLoading ? (
                      <div style={{
                        width: '14px', height: '14px', borderRadius: '50%',
                        border: '2px solid rgba(255,255,255,0.3)',
                        borderTopColor: '#fff',
                        animation: 'spin 0.8s linear infinite',
                      }} />
                    ) : '➤'}
                  </button>
                </div>
                <div style={{
                  textAlign: 'center',
                  fontSize: '0.65rem',
                  color: 'rgba(255,255,255,0.2)',
                  marginTop: '6px',
                }}>
                  Powered by Apparel Artisan AI · Press Enter to send
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
