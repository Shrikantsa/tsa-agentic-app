import React, { useState, useEffect, useRef } from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { Message } from '../types/message';
import { chatService } from '../services/chatService';

export const Chat: React.FC = () => {
  const [history, setHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when history changes
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current?.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 0);
    }
  }, [history]);

  const sendMessage = async () => {
    const userMessage = message.trim();
    if (!userMessage || loading) {
      return;
    }

    const newMessage: Message = {
      id: Date.now(),
      sender: 'user',
      message: userMessage,
    };

    // Add user message to history and clear input
    setHistory([...history, newMessage]);
    setMessage('');

    await askLLM(newMessage);
  };

  const askLLM = async (userMsg: Message) => {
    try {
      setLoading(true);
      setError(null);

      // Get response from LLM
      const botReply = await chatService.sendMessageToLLM(userMsg.message);

      const newBotMessage: Message = {
        id: Date.now(),
        sender: 'bot',
        message: botReply,
      };

      // Add bot message to history
      setHistory(prev => [...prev, newBotMessage]);
    } catch (err: any) {
      console.error('Error communicating with LLM:', err);
      setError(err?.message || 'Failed to get response');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="bg-gray-900 text-white h-screen w-screen flex items-center justify-center sm:p-4 font-sans">
      <div className="flex flex-col w-full max-w-2xl h-full sm:max-h-[90%] bg-gray-800 sm:rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="flex items-center p-4 border-b border-gray-700">
          <i className="bi bi-chat-dots-fill text-teal-600 text-3xl md:text-4xl mr-4"></i>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white">TSA AI Chat</h1>
            <p className="text-sm md:text-base text-gray-400">Your AI assistant</p>
          </div>
        </header>

        {/* Chat History */}
        <main
          ref={chatContainerRef}
          className="flex-grow p-4 overflow-y-auto scroll-smooth"
        >
          <div className="flex flex-col space-y-4">
            {/* No history found */}
            {history.length === 0 && !loading && (
              <div className="flex justify-center items-center h-full">
                <p className="text-gray-500">Start the conversation by typing a message below.</p>
              </div>
            )}

            {/* Chat messages */}
            {history.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col ${
                  item.sender === 'user'
                    ? 'self-end items-end'
                    : 'self-start items-start'
                }`}
              >
                <p
                  className={`mb-1 text-xs ${
                    item.sender === 'user'
                      ? 'text-teal-400 me-3'
                      : 'text-gray-400 ms-3'
                  }`}
                >
                  {item.sender === 'user' ? 'You' : item.modelName || 'TSA Bot'}
                </p>
                <div
                  className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                    item.sender === 'user'
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-700 text-gray-100'
                  }`}
                >
                  <p className="text-sm md:text-base">{item.message}</p>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="self-start items-start">
                <p className="mb-1 text-xs text-gray-400 ms-3">TSA Bot</p>
                <div className="bg-gray-700 px-4 py-2 rounded-lg">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="self-center">
                <p className="text-sm text-red-400">Error: {error}</p>
              </div>
            )}
          </div>
        </main>

        {/* Input Area */}
        <footer className="p-4 border-t border-gray-700 bg-gray-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={loading}
              className="flex-grow px-4 py-2 bg-gray-700 text-white rounded-full outline-none focus:ring-2 focus:ring-teal-600 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !message.trim()}
              className="px-6 py-2 bg-teal-600 text-white rounded-full font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <i className="bi bi-send-fill"></i>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
