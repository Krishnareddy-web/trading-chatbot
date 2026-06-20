import React, { useState, useEffect, useRef } from 'react';
import Spinner from './Spinner';
import Login from './Login';
import { useAuth } from './context/AuthContext';
import { TRADING_SYSTEM_PROMPT } from './tradingPrompt';

const ChatInput = ({ onSend, isNewChat }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleVoiceInput = () => {
      if (isListening) {
          recognitionRef.current?.stop();
          setIsListening(false);
          return;
      }
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
          alert("Your browser doesn't support speech recognition. Try using Chrome.");
          return;
      }
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = true;
      recognition.interimResults = true;

      let currentFinal = input.trim();

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
          let interimTranscript = '';
          let newlyFinal = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
              if (event.results[i].isFinal) {
                  newlyFinal += event.results[i][0].transcript;
              } else {
                  interimTranscript += event.results[i][0].transcript;
              }
          }
          if (newlyFinal) {
              currentFinal = (currentFinal ? currentFinal + ' ' : '') + newlyFinal.trim();
          }
          setInput((currentFinal ? currentFinal + ' ' : '') + interimTranscript);
      };
      recognition.onerror = (e) => {
          console.error("Speech error:", e.error);
          setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      try { recognition.start(); } catch(e) { setIsListening(false); }
  };

  const handleFileUpload = (e) => {
      const file = e.target.files[0];
      if (file) {
          const fileUrl = URL.createObjectURL(file);
          onSend(input, fileUrl);
          setInput('');
      }
      e.target.value = null; 
  };

  const handleSubmit = (e) => {
      e.preventDefault();
      if (!input.trim()) return;
      onSend(input, null);
      setInput('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      <form onSubmit={handleSubmit} className="relative flex items-center bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden focus-within:ring-1 focus-within:ring-gray-400 shadow-xl">
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
          <button type="button" onClick={() => fileInputRef.current.click()} className="p-3 ml-2 text-gray-300 hover:text-white transition rounded-full hover:bg-[#444]" title="Attach image">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
          </button>
          
          <input 
              type="text" value={input} onChange={e => setInput(e.target.value)}
              placeholder="Ask anything" 
              className="flex-1 bg-transparent text-white py-4 px-2 focus:outline-none placeholder-gray-400 text-base"
          />
          
          <div className="flex items-center mr-2 gap-1">
              <button type="button" onClick={handleVoiceInput} className={`p-2 transition rounded-full ${isListening ? 'text-red-500 bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse' : 'text-gray-400 hover:text-white'}`} title="Use voice input">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
              </button>
              
              <button type="submit" disabled={!input.trim()} className={`p-2 ml-1 rounded-full flex items-center justify-center transition ${input.trim() ? 'bg-white text-black hover:bg-gray-200' : 'bg-[#2f2f2f] text-gray-500 cursor-not-allowed'}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
              </button>
          </div>
      </form>

      {isNewChat && (
         <div className="flex items-center justify-center gap-3 mt-4 flex-wrap">
            <button type="button" onClick={() => setInput("What is your daily bias for BTCUSDT today? Walk me through the top-down analysis.")} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-black/20 backdrop-blur-md text-xs text-gray-300 hover:bg-white/10 transition">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg> Daily bias analysis
            </button>
            <button type="button" onClick={() => setInput("Explain order blocks and fair value gaps with examples")} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-black/20 backdrop-blur-md text-xs text-gray-300 hover:bg-white/10 transition">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg> OB + FVG setup
            </button>
            <button type="button" onClick={() => setInput("Where is liquidity resting on NIFTY50 right now? Identify equal highs/lows and sweep zones.")} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-black/20 backdrop-blur-md text-xs text-gray-300 hover:bg-white/10 transition">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg> Liquidity mapping
            </button>
            <button type="button" onClick={() => setInput("What are the risk management rules I should follow as an intraday trader?")} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-black/20 backdrop-blur-md text-xs text-gray-300 hover:bg-white/10 transition">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> Risk management
            </button>
         </div>
      )}
    </div>
  );
};

function App() {
  const [chats, setChats] = useState([]); 
  const [activeChatId, setActiveChatId] = useState(null);
  
  // Menu States
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const { currentUser, logout } = useAuth();
  const isAuthenticated = !!currentUser;
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState(null);

  const messagesEndRef = useRef(null);
  const isUserScrolledUp = useRef(false);

  const activeChat = chats.find(c => c.id === activeChatId);
  const messages = activeChat ? activeChat.messages : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.chat-menu-container')) setMenuOpenId(null);
      if (!e.target.closest('.profile-menu-container')) setProfileMenuOpen(false);
      if (!e.target.closest('.header-menu-container')) setHeaderMenuOpen(false);
      if (!e.target.closest('.model-menu-container')) setModelMenuOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSend = async (text, fileUrl = null) => {
    if (!isAuthenticated) {
        setLoginModalMode('login');
        return;
    }
    
    if (!text.trim() && !fileUrl) return;

    const userText = text.trim();
    const newMsg = { sender: 'user', text: userText, image: fileUrl };

    let targetId = activeChatId;

    if (!activeChatId) {
      targetId = Math.random().toString(36).substring(7);
      const title = userText ? (userText.length > 25 ? userText.substring(0, 25) + '...' : userText) : 'Image Upload';
      const newChat = { id: targetId, title: title, messages: [newMsg] };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(targetId);
    } else {
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId ? { ...chat, messages: [...chat.messages, newMsg] } : chat
      ));
    }

    // Build conversation history for Ollama
    const messagesForOllama = [
      { role: 'system', content: TRADING_SYSTEM_PROMPT }
    ];

    const existingChat = chats.find(c => c.id === targetId);
    if (existingChat) {
      // User prioritized accuracy over speed, so we send the FULL chat history
      existingChat.messages.forEach(msg => {
        messagesForOllama.push({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text || ''
        });
      });
    }
    
    // Add current message
    messagesForOllama.push({ role: 'user', content: userText });

    setIsGenerating(true);

    try {
      const response = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2', // Standard fast model
          messages: messagesForOllama,
          stream: true,
          options: {
            num_ctx: 8192 // Maximize brain capacity for deep thinking
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      // Hide the "Thinking..." pulse block
      setIsGenerating(false);

      // Create an empty bot message to append to
      const botMsgId = Date.now().toString();
      const botMsg = { id: botMsgId, sender: 'bot', text: '' };
      
      setChats(prev => prev.map(chat => 
          chat.id === targetId ? { ...chat, messages: [...chat.messages, botMsg] } : chat
      ));

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let botText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');
        
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.message?.content) {
              botText += parsed.message.content;
              
              // Update the specific message with the new chunk
              setChats(prev => prev.map(chat => {
                if (chat.id === targetId) {
                  const newMessages = chat.messages.map(m => m.id === botMsgId ? { ...m, text: botText } : m);
                  return { ...chat, messages: newMessages };
                }
                return chat;
              }));
              
              // Keep scrolling to the bottom as text streams in, unless user manually scrolled up
              if (!isUserScrolledUp.current) {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
              }
            }
          } catch (e) {
            console.error("Error parsing stream chunk:", e);
          }
        }
      }

    } catch (error) {
      console.error("Failed to fetch from Ollama:", error);
      setIsGenerating(false);
      const errorMsg = { sender: 'bot', text: "Error connecting to AI! Please ensure Ollama is installed and running on your computer, and that you have pulled a model (e.g., run `ollama run llama3.2` in your terminal)." };
      setChats(prev => prev.map(chat => 
          chat.id === targetId ? { ...chat, messages: [...chat.messages, errorMsg] } : chat
      ));
    }
  };

  const handleScroll = (e) => {
      const { scrollTop, scrollHeight, clientHeight } = e.target;
      const scrolledUp = scrollHeight - scrollTop - clientHeight > 100;
      setShowScrollButton(scrolledUp);
      isUserScrolledUp.current = scrolledUp;
  };

  const handleNewChat = () => setActiveChatId(null);

  const handleDeleteChat = (e, id) => {
    e.stopPropagation();
    setChats(prev => prev.filter(c => c.id !== id));
    if (activeChatId === id) setActiveChatId(null);
    setMenuOpenId(null);
    setHeaderMenuOpen(false);
  };

  const handleShareClick = (e) => {
      e.stopPropagation();
      setMenuOpenId(null);
      setHeaderMenuOpen(false);
      setShareModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#050505] text-gray-200 font-sans selection:bg-gray-600 overflow-hidden relative">
      
      {/* Sidebar Overlay on Mobile */}
      {isSidebarOpen && (
          <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsSidebarOpen(false)}></div>
      )}
      <div className={`flex-shrink-0 transition-all duration-300 bg-[#0a0a0a] border-white/10 z-50 overflow-hidden absolute md:relative h-full ${isSidebarOpen ? 'w-[280px] border-r' : 'w-0 border-r-0'}`}>
        <aside className="w-[280px] flex flex-col h-full relative">
          
          <div className="p-3 flex items-center justify-between gap-2">
            <button 
                className="flex items-center justify-center p-2 rounded-lg hover:bg-white/10 text-gray-300 hover:text-white transition group relative" 
                onClick={() => setIsSidebarOpen(false)}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition z-50">
                    Close sidebar
                </div>
            </button>
            <button onClick={handleNewChat} className="flex-1 flex items-center justify-between hover:bg-white/10 p-2 rounded-lg transition text-sm font-medium text-white group">
                <div className="flex items-center gap-2">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
                    New chat
                </div>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 group-hover:text-white transition"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
          </div>
          
          <div className="px-3 pt-1">
              <div className="relative">
                  <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  <input type="text" placeholder="Search chats" className="w-full bg-black/40 border border-white/5 text-gray-300 text-sm rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:border-white/20 transition shadow-inner" />
              </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 mt-2 no-scrollbar-x">
              {chats.length > 0 ? (
                  <div className="mb-2 text-xs font-semibold text-gray-500 px-3 mt-2">Today</div>
              ) : (
                  <div className="px-3 text-xs text-gray-500 mt-4 text-center">No chat history yet</div>
              )}
              
              {chats.map(chat => (
                  <div 
                      key={chat.id}
                      onClick={() => setActiveChatId(chat.id)}
                      className={`group relative flex items-center justify-between cursor-pointer p-2.5 rounded-lg transition text-sm mb-1 ${activeChatId === chat.id ? 'bg-white/10 text-white shadow-sm' : 'hover:bg-white/5 text-gray-300'}`}
                  >
                      <div className="truncate flex-1 pr-6">{chat.title}</div>
                      
                      <div className={`chat-menu-container absolute right-2 flex items-center ${menuOpenId === chat.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                          <button onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === chat.id ? null : chat.id); }} className="p-1 rounded text-gray-400 hover:text-white transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
                          </button>
                          
                          {menuOpenId === chat.id && (
                              <div className="absolute top-8 right-0 z-50 w-48 bg-[#1a1120]/90 backdrop-blur-xl rounded-xl shadow-xl border border-white/10 py-1 text-sm font-medium">
                                  <div onClick={handleShareClick} className="px-3 py-2.5 text-gray-200 hover:bg-white/10 flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg> Share
                                  </div>
                                  <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg> Start a group chat
                                  </div>
                                  <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> Rename
                                  </div>
                                  <div className="my-1 border-b border-[#444]"></div>
                                  <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg> Pin chat
                                  </div>
                                  <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg> Archive
                                  </div>
                                  <div onClick={(e) => handleDeleteChat(e, chat.id)} className="px-3 py-2.5 text-red-500 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg> Delete
                                  </div>
                              </div>
                          )}
                      </div>
                  </div>
              ))}
          </div>
          
          {isAuthenticated ? (
              <div className="profile-menu-container relative mt-auto p-2 border-t border-white/10">
                  {profileMenuOpen && (
                      <div className="absolute bottom-16 left-2 w-64 bg-[#0a0a0a]/90 backdrop-blur-xl rounded-xl shadow-xl border border-white/10 py-2 text-sm font-medium z-50">
                          <div className="px-4 py-2 flex items-center gap-3">
                               <div className="w-9 h-9 rounded-[10px] bg-white/20 p-[1px] shadow-lg flex-shrink-0">
                                   <div className="w-full h-full bg-[#0a0a0a] rounded-[9px] flex items-center justify-center text-white">
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                   </div>
                               </div>
                               <div className="text-gray-200 truncate flex-1">
                                  <div className="font-semibold text-base truncate">{currentUser?.username || currentUser?.displayName || (currentUser?.email ? currentUser.email.split('@')[0] : 'User')}</div>
                                  <div className="text-xs text-gray-400 font-normal">Go</div>
                               </div>
                               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><polyline points="9 18 15 12 9 6"></polyline></svg>
                          </div>
                          <div className="my-1 border-b border-[#444]"></div>
                          <div className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"></path></svg> Upgrade plan
                          </div>
                          <div className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg> Personalization
                          </div>
                          <div className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg> Profile
                          </div>
                          <div className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg> Settings
                          </div>
                          <div className="my-1 border-b border-[#444]"></div>
                          <div className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center justify-between cursor-pointer transition">
                              <div className="flex items-center gap-3">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg> Help
                              </div>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                          </div>
                          <div className="my-1 border-b border-[#444]"></div>
                          <div onClick={() => { setShowLogoutModal(true); setProfileMenuOpen(false); }} className="px-4 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg> Log out
                          </div>
                      </div>
                  )}
                  
                  <button onClick={() => setProfileMenuOpen(!profileMenuOpen)} className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/10 transition text-left group">
                      <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-[10px] bg-white/20 p-[1px] shadow-lg flex-shrink-0">
                              <div className="w-full h-full bg-[#0a0a0a] rounded-[9px] flex items-center justify-center text-white">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                              </div>
                          </div>
                          <div className="truncate text-sm font-semibold text-gray-200">
                              {currentUser?.username || currentUser?.displayName || (currentUser?.email ? currentUser.email.split('@')[0] : 'User')} <br/><span className="text-xs text-gray-500 font-normal">Go</span>
                          </div>
                      </div>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 group-hover:text-white transition"><path d="M21 8v13H3V8"></path><path d="M1 3h22v5H1z"></path><path d="M10 12h4"></path></svg>
                  </button>
              </div>
          ) : (
              <div className="mt-auto p-4 border-t border-white/10 flex flex-col gap-3">
                  <h3 className="text-white font-semibold text-[15px]">Get responses tailored to you</h3>
                  <p className="text-gray-400 text-sm mb-1 leading-relaxed">
                      Log in to get answers based on saved chats, plus create images and upload files.
                  </p>
                  <button onClick={() => setLoginModalMode('login')} className="w-full py-2.5 bg-[#2f2f2f] text-white text-sm font-semibold rounded-lg hover:bg-[#3f3f3f] transition border border-white/10">
                      Log in
                  </button>
              </div>
          )}
        </aside>
      </div>

      <main className="flex-1 flex flex-col relative h-full bg-transparent overflow-hidden z-10">
        <header className="h-14 flex items-center justify-between px-4 relative z-10">
            <div className="flex items-center gap-3">
                {!isSidebarOpen && (
                    <button className="flex items-center justify-center p-2 rounded-lg hover:bg-[#2f2f2f] text-gray-400 hover:text-white transition group relative" onClick={() => setIsSidebarOpen(true)}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg>
                        <div className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition z-50">
                            Open sidebar
                        </div>
                    </button>
                )}
                <div className="relative model-menu-container">
                    <span onClick={() => setModelMenuOpen(!modelMenuOpen)} className="font-semibold text-gray-200 flex items-center gap-1.5 text-lg hover:bg-white/10 px-3 py-1.5 rounded-lg cursor-pointer transition">
                        tradewithkrishna-bot 
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 mt-1"><polyline points="6 9 12 15 18 9"></polyline></svg>
                    </span>
                    
                    {modelMenuOpen && (
                        <div className="absolute top-12 left-0 z-50 w-80 bg-[#0a0a0a]/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 p-1.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between p-3 rounded-xl hover:bg-[#3f3f3f] cursor-pointer transition">
                                <div className="flex items-center gap-3">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"></path></svg>
                                    <div>
                                        <div className="text-white font-medium text-[15px]">Tradewithkrishna Plus</div>
                                        <div className="text-gray-400 text-sm">Our smartest model & more</div>
                                    </div>
                                </div>
                                <button className="px-3 py-1 bg-black text-white text-xs font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition">
                                    Upgrade
                                </button>
                            </div>
                            
                            <div className="flex items-center p-3 rounded-xl bg-[#3f3f3f] cursor-pointer transition">
                                <div className="flex items-center gap-3">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"></path></svg>
                                    <div>
                                        <div className="text-white font-medium text-[15px]">Tradewithkrishna</div>
                                        <div className="text-gray-400 text-sm">Great for everyday tasks</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="flex items-center gap-2 header-menu-container relative">
                {!isAuthenticated ? (
                    <div className="flex items-center gap-3 mr-2">
                        <button onClick={() => setLoginModalMode('login')} className="px-4 py-2 bg-transparent text-white text-sm font-semibold rounded-full hover:bg-white/10 transition">
                            Log in
                        </button>
                        <button onClick={() => setLoginModalMode('signup')} className="px-4 py-2 bg-white text-black text-sm font-semibold rounded-full hover:bg-gray-200 transition">
                            Sign up for free
                        </button>
                    </div>
                ) : (
                    <>
                        <button onClick={handleShareClick} className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:bg-[#2f2f2f] transition">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg> Share
                        </button>
                        <div className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#2f2f2f] cursor-pointer transition text-gray-400" onClick={() => setHeaderMenuOpen(!headerMenuOpen)}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
                        </div>
                        
                        {headerMenuOpen && (
                            <div className="absolute top-10 right-0 z-50 w-56 bg-[#0a0a0a]/90 backdrop-blur-xl rounded-xl shadow-xl border border-white/10 py-1 text-sm font-medium">
                                <div onClick={handleShareClick} className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg> Start a group chat
                                </div>
                                <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line><line x1="15" y1="3" x2="15" y2="21"></line></svg> View files in chat
                                </div>
                                <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg> Pin chat
                                </div>
                                <div className="px-3 py-2.5 text-gray-200 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg> Archive
                                </div>
                                <div className="my-1 border-b border-[#444]"></div>
                                <div onClick={(e) => { if(activeChatId) handleDeleteChat(e, activeChatId); }} className="px-3 py-2.5 text-red-500 hover:bg-[#3f3f3f] flex items-center gap-3 cursor-pointer transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg> Delete
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </header>

        {!activeChatId && messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-4 relative z-10">
                <h1 className="text-3xl font-semibold text-white mb-8 tracking-wide">Where should we begin?</h1>
                <ChatInput onSend={handleSend} isNewChat={true} />
            </div>
        ) : (
            <>
                <div className="flex-1 overflow-y-auto w-full relative z-10" onScroll={handleScroll}>
                    <div className="max-w-3xl mx-auto flex flex-col gap-8 p-4 md:py-8">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`animate-message-slide flex gap-6 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {msg.sender === 'bot' && (
                                <div className="w-8 h-8 rounded-[10px] bg-white/20 p-[1px] shadow-lg flex-shrink-0 mt-1">
                                    <div className="w-full h-full bg-[#0a0a0a] rounded-[9px] flex items-center justify-center text-white font-bold text-sm">
                                        $
                                    </div>
                                </div>
                            )}
                            
                            <div className={`max-w-[85%] rounded-2xl ${msg.sender === 'user' ? 'bg-white/10 backdrop-blur-md text-gray-100 p-4 border border-white/5' : 'text-gray-200 p-1'}`}>
                                {msg.image && (
                                    <img src={msg.image} alt="Uploaded chart" className="max-w-full rounded-lg mb-2 max-h-72 object-contain border border-[#444] shadow-sm" />
                                )}
                                {msg.text && (
                                    <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                                        {msg.text}
                                    </div>
                                )}
                                {msg.sender === 'bot' && (
                                    <div className="flex items-center gap-1 mt-3 text-gray-400">
                                        <button className="p-1.5 hover:bg-white/10 hover:text-gray-200 rounded transition" title="Copy to clipboard" onClick={() => navigator.clipboard.writeText(msg.text)}>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                        </button>
                                        <button className="p-1.5 hover:bg-white/10 hover:text-gray-200 rounded transition" title="Good response">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                                        </button>
                                        <button className="p-1.5 hover:bg-white/10 hover:text-gray-200 rounded transition" title="Bad response">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2"></path></svg>
                                        </button>
                                        <button className="p-1.5 hover:bg-white/10 hover:text-gray-200 rounded transition" title="Regenerate">
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    
                    {isGenerating && (
                        <div className="animate-message-slide flex gap-6 justify-start">
                            <div className="w-8 h-8 rounded-[10px] bg-white/20 p-[1px] shadow-lg flex-shrink-0 mt-1">
                                <div className="w-full h-full bg-[#0a0a0a] rounded-[9px] flex items-center justify-center text-white font-bold text-sm">
                                    $
                                </div>
                            </div>
                            <div className="text-gray-300 p-1 flex items-center text-sm font-semibold animate-pulse">
                                Thinking...
                            </div>
                        </div>
                    )}
                    
                    <div ref={messagesEndRef} className="h-32 md:h-40 flex-shrink-0 w-full" />
                    </div>
                </div>
                
                {showScrollButton && (
                    <button 
                        onClick={() => {
                            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
                            isUserScrolledUp.current = false;
                        }}
                        className="absolute bottom-36 left-1/2 transform -translate-x-1/2 z-50 w-8 h-8 flex items-center justify-center rounded-full bg-[#2f2f2f] border border-[#444] text-gray-300 hover:bg-[#3f3f3f] transition shadow-lg"
                        title="Scroll to bottom"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
                    </button>
                )}
                
                <div className="absolute bottom-0 left-0 w-full pointer-events-none bg-gradient-to-t from-black via-black/80 to-transparent pt-12 pb-6 px-4 z-10">
                    <div className="pointer-events-auto">
                        <ChatInput onSend={handleSend} isNewChat={false} />
                        <div className="text-center text-xs text-gray-500 mt-3 max-w-3xl mx-auto">
                            tradewithkrishna-bot can make mistakes. Consider verifying important information.
                        </div>
                    </div>
                </div>
            </>
        )}

      </main>

      {/* Share Modal */}
      {shareModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-[#1a1120]/90 backdrop-blur-2xl rounded-3xl w-full max-w-[600px] overflow-hidden flex flex-col shadow-2xl relative border border-white/10">
                  <div className="flex items-center justify-between p-6 pb-4">
                      <h2 className="text-2xl font-bold text-white tracking-wide">{activeChat ? activeChat.title : 'New Chat'}</h2>
                      <button onClick={() => setShareModalOpen(false)} className="text-gray-400 hover:text-white transition p-1 rounded-full hover:bg-[#444]">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                  </div>
                  
                  <div className="px-6 py-2">
                      <div className="bg-[#171717] rounded-xl h-64 relative overflow-hidden border border-[#333] p-4 flex flex-col justify-end shadow-inner">
                          {/* Chat Preview placeholder */}
                          <div className="absolute top-4 left-4 right-4 bottom-16 bg-[#2f2f2f] rounded-lg opacity-50 p-4">
                             <div className="w-3/4 h-4 bg-[#444] rounded mb-3"></div>
                             <div className="w-1/2 h-4 bg-[#444] rounded mb-3"></div>
                             <div className="w-full h-24 bg-[#444] rounded mt-6"></div>
                          </div>
                          
                          <div className="text-right z-10 mr-2 mb-2">
                            <span className="font-bold text-2xl text-white tracking-tight">tradewithkrishna-bot</span>
                          </div>
                      </div>
                  </div>
                  
                  <div className="p-6 pt-8 pb-8 flex flex-col items-center">
                      <div className="flex items-center gap-8 md:gap-12 mb-8">
                          {/* Copy Link */}
                          <div className="flex flex-col items-center gap-3 cursor-pointer group">
                              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center group-hover:scale-105 transition shadow-lg">
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                              </div>
                              <span className="text-sm font-semibold text-gray-200">Copy link</span>
                          </div>
                          {/* X */}
                          <div className="flex flex-col items-center gap-3 cursor-pointer group">
                              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center group-hover:scale-105 transition shadow-lg">
                                  <span className="text-black font-extrabold text-3xl" style={{fontFamily: "Arial, sans-serif"}}>X</span>
                              </div>
                              <span className="text-sm font-semibold text-gray-200">X</span>
                          </div>
                          {/* LinkedIn */}
                          <div className="flex flex-col items-center gap-3 cursor-pointer group">
                              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center group-hover:scale-105 transition shadow-lg">
                                  <span className="text-black font-extrabold text-2xl tracking-tighter">in</span>
                              </div>
                              <span className="text-sm font-semibold text-gray-200">LinkedIn</span>
                          </div>
                          {/* Reddit */}
                          <div className="flex flex-col items-center gap-3 cursor-pointer group">
                              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center group-hover:scale-105 transition shadow-lg">
                                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="9" cy="10" r="1.5" fill="black"></circle><circle cx="15" cy="10" r="1.5" fill="black"></circle><path d="M8 15c2 2 6 2 8 0"></path></svg>
                              </div>
                              <span className="text-sm font-semibold text-gray-200">Reddit</span>
                          </div>
                      </div>
                      <div className="text-gray-400 text-sm font-medium">
                          Memory sources won't be shared with viewers.
                      </div>
                  </div>
              </div>
          </div>
      )}
      
      {/* Logout Modal */}
      {showLogoutModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="w-full max-w-[360px] bg-[#212121] rounded-2xl p-6 shadow-2xl border border-white/10">
                  <h2 className="text-xl font-semibold text-white text-center mb-6 px-4">
                      Are you sure you want to log out?
                  </h2>
                  <p className="text-gray-300 text-sm text-center mb-8 px-2">
                      Log out of Tradewithkrishna as {currentUser?.email || 'User'}?
                  </p>
                  
                  <div className="flex flex-col gap-3">
                      <button 
                          onClick={async () => { await logout(); setShowLogoutModal(false); setProfileMenuOpen(false); }}
                          className="w-full py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition"
                      >
                          Log out
                      </button>
                      <button 
                          onClick={() => setShowLogoutModal(false)}
                          className="w-full py-3 bg-transparent text-white font-semibold rounded-full border border-gray-600 hover:bg-white/10 transition"
                      >
                          Cancel
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Login Modal */}
      {loginModalMode && (
          <Login 
              initialMode={loginModalMode}
              onClose={() => setLoginModalMode(null)} 
              onLogin={() => {
                  setLoginModalMode(null);
              }} 
          />
      )}
    </div>
  );
}

export default App;
