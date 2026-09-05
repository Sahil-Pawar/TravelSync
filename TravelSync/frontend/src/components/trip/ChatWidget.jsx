import { useState, useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "../../api/axiosConfig";
import { FaComments, FaTimes, FaPaperPlane } from "react-icons/fa";
import { format } from "date-fns";

export default function ChatWidget({ tripId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  
  const stompClientRef = useRef(null);
  const messagesEndRef = useRef(null);
  const myEmail = localStorage.getItem("userEmail") || "";

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Load chat history
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`/chat/${tripId}`);
        setMessages(response.data);
      } catch (error) {
        console.error("Error fetching messages:", error);
      }
    };

  // Connect WebSocket
  useEffect(() => {
    if (!isOpen) return;

    fetchMessages();
    setIsConnecting(true);

    const token = localStorage.getItem("token");
    const wsUrl = import.meta.env.VITE_WS_URL || "http://localhost:8080/ws";
    const socket = new SockJS(wsUrl);
    const stompClient = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
    });

    stompClient.onConnect = () => {
      setIsConnecting(false);
      // Subscribe to chat channel
      stompClient.subscribe(`/topic/trip/${tripId}/chat`, (message) => {
        if (message.body) {
          const newMessage = JSON.parse(message.body);
          setMessages((prev) => [...prev, newMessage]);
        }
      });
    };

    stompClient.onStompError = (frame) => {
      console.error("Broker reported error: " + frame.headers["message"]);
      setIsConnecting(false);
    };

    stompClient.activate();
    stompClientRef.current = stompClient;

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
      }
    };
  }, [isOpen, tripId]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: `/app/chat.send/${tripId}`,
        body: JSON.stringify({ content: inputMessage }),
      });
      setInputMessage("");
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40">
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3.5 sm:p-4 shadow-xl shadow-blue-600/30 transition-transform transform hover:scale-105 active:scale-95 flex items-center justify-center relative"
        >
          <FaComments className="text-xl sm:text-2xl" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-[calc(100vw-2rem)] max-w-sm sm:w-96 flex flex-col h-[460px] max-h-[75vh] overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 flex justify-between items-center shadow-md z-10">
            <div className="flex items-center gap-2">
              <FaComments className="text-xl" />
              <h3 className="font-bold font-sans">Trip Chat</h3>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <FaTimes />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
            {isConnecting && messages.length === 0 && (
              <div className="text-center text-sm text-gray-400 mt-10">Connecting to chat...</div>
            )}
            
            {messages.length === 0 && !isConnecting && (
              <div className="text-center text-sm text-gray-400 mt-10">
                No messages yet. Say hi! 👋
              </div>
            )}

            {messages.map((msg, idx) => {
              const isMine = msg.senderEmail === myEmail;
              const showName = idx === 0 || messages[idx - 1].senderEmail !== msg.senderEmail;
              
              return (
                <div key={msg.id || idx} className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
                  {showName && !isMine && (
                    <span className="text-xs text-gray-500 mb-1 ml-1">{msg.senderName}</span>
                  )}
                  
                  <div className={`relative max-w-[80%] px-4 py-2 rounded-2xl shadow-sm text-sm ${
                    isMine 
                      ? "bg-blue-600 text-white rounded-br-sm" 
                      : "bg-white border border-gray-100 text-slate-800 rounded-bl-sm"
                  }`}>
                    {msg.content}
                  </div>
                  
                  <span className={`text-[10px] text-gray-400 mt-1 ${isMine ? "mr-1" : "ml-1"}`}>
                    {format(new Date(msg.timestamp), "h:mm a")}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-100">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button 
                type="submit"
                disabled={!inputMessage.trim() || isConnecting}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FaPaperPlane className="text-sm ml-[-2px]" />
              </button>
            </form>
          </div>
          
        </div>
      )}
    </div>
  );
}
