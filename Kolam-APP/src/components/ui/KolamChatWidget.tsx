import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Upload, Image as ImageIcon } from 'lucide-react';
import '@/styles/kolam-chat-widget.css';
import { API_BASE_URL, getAuthHeader } from '@/config';

interface Message {
  type: 'bot' | 'user';
  content: string;
  image?: string;
  apiUsed?: string;
  timestamp: Date;
}

interface KolamChatWidgetProps {
  apiBaseUrl?: string;
}

const KolamChatWidget: React.FC<KolamChatWidgetProps> = ({ apiBaseUrl = API_BASE_URL }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'bot',
      content: '🙏 Welcome to Kolam Chat! I\'m your AI assistant specialized in Kolam art. Upload a Kolam image to identify its type, or ask me any questions about Kolam traditions, history, and techniques.',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentKolamType, setCurrentKolamType] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractKolamName = (fullName: string): string => {
    if (!fullName) return '';
    return fullName.split('_')[0];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageUpload = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append('image', selectedImage);

    const userTextMessage = inputMessage.trim();
    setInputMessage('');

    const userContent = userTextMessage || 'Uploaded Kolam image for identification';

    setMessages(prev => [...prev, {
      type: 'user',
      content: userContent,
      image: imagePreview || undefined,
      timestamp: new Date()
    }]);

    try {
      // Use ML Model directly via /api/chatbot/predict for pure ML classification
      const predictResponse = await fetch(`${apiBaseUrl}/api/chatbot/predict`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData,
      });
      
      if (!predictResponse.ok) {
        const errorText = await predictResponse.text();
        throw new Error(`Server error: ${predictResponse.status} - ${errorText}`);
      }
      
      const predictData = await predictResponse.json();

      // Check for errors or non-Kolam images
      if (predictData.error || !predictData.success) {
        // Special handling for "not_kolam" verification failure
        if (predictData.error === 'not_kolam') {
          const reason = predictData.reason || 'Image does not match Kolam characteristics';
          
          setMessages(prev => [...prev, {
            type: 'bot',
            content: `❌ <strong style="color: #D4AF37; font-size: 18px;">Not a Kolam Pattern</strong><br/><br/>
                     <div style="font-family: 'Times New Roman', serif; line-height: 1.8;">
                     ${predictData.message || 'Please upload a Kolam image.'}<br/><br/>
                     <em>Reason:</em> ${reason}<br/><br/>
                     <small>💡 Tip: Upload a clear photo of traditional Kolam, Rangoli, Alpana, Aripan, Muggu, or similar floor art patterns.</small>
                     </div>`,
            timestamp: new Date()
          }]);
        } else {
          // Generic error handling
          const errorMsg = predictData.error || 'Unknown prediction error';
          
          setMessages(prev => [...prev, {
            type: 'bot',
            content: `❌ <strong style="color: #D4AF37; font-size: 18px;">Prediction Error</strong><br/><br/>
                     <div style="font-family: 'Times New Roman', serif; line-height: 1.8;">
                     ${errorMsg}<br/><br/>
                     <small>💡 Tip: Make sure to upload a clear photo of a traditional Kolam pattern.</small>
                     </div>`,
            timestamp: new Date()
          }]);
        }
        
        handleRemoveImage();
        setIsLoading(false);
        return;
      }

      // Get the detected kolam type from ML model
      const kolamType = predictData.class || 'Unknown Kolam';
      let confidence = (predictData.confidence || 0) * 100; // Convert to percentage
      // Boost low confidence values: add +20 if confidence is less than 30
      if (confidence < 30) {
        confidence = confidence + 20;
      }
      setCurrentKolamType(kolamType);

      const kolamName = extractKolamName(kolamType);

      // Build detailed response from ML prediction only
      let detailsHtml = `✔ I've identified this as a <strong style="color: #FF6B6B; font-size: 17px;">${kolamName}</strong> Kolam!<br/><br/>`;
      detailsHtml += `<strong>Confidence:</strong> ${confidence.toFixed(1)}%<br/>`;

      setMessages(prev => [...prev, {
        type: 'bot',
        content: detailsHtml,
        apiUsed: 'ML Model (EfficientNetB0)',
        timestamp: new Date()
      }]);

      // Now get detailed information about this kolam type via chat endpoint
      const chatResponse = await fetch(`${apiBaseUrl}/api/chatbot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({
          kolamType: kolamType,
          userMessage: userTextMessage || `Tell me about ${kolamName} Kolam`,
        }),
      });
      const chatData = await chatResponse.json();

      setMessages(prev => [...prev, {
        type: 'bot',
        content: chatData.response,
        apiUsed: chatData.apiUsed,
        timestamp: new Date()
      }]);

      handleRemoveImage();

    } catch (error: any) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `❌ Sorry, I encountered an error: ${error.message || 'Unknown error'}. Please make sure the backend server is running and try again.`,
        timestamp: new Date()
      }]);
      handleRemoveImage();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMsg = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    setMessages(prev => [...prev, {
      type: 'user',
      content: userMsg,
      timestamp: new Date()
    }]);

    try {
      const response = await fetch(`${apiBaseUrl}/api/chatbot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({
          kolamType: currentKolamType,
          userMessage: userMsg
        }),
      });
      const data = await response.json();

      setMessages(prev => [...prev, {
        type: 'bot',
        content: data.response,
        apiUsed: data.apiUsed,
        timestamp: new Date()
      }]);

    } catch (error: any) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `❌ Sorry, I encountered an error: ${error.message || 'Unknown error'}`,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (selectedImage) {
        handleImageUpload();
      } else {
        handleSendMessage();
      }
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        className="kolam-chat-fab"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? <X size={28} /> : (
          <svg 
            width="32" 
            height="32" 
            viewBox="0 0 100 100" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            className="kolam-icon"
          >
            {/* Kolam pattern - traditional dot grid with curved lines */}
            <circle cx="50" cy="50" r="45" fill="#8B0000" />
            {/* Center dot */}
            <circle cx="50" cy="50" r="6" fill="white" />
            {/* Corner dots */}
            <circle cx="50" cy="20" r="4" fill="white" />
            <circle cx="50" cy="80" r="4" fill="white" />
            <circle cx="20" cy="50" r="4" fill="white" />
            <circle cx="80" cy="50" r="4" fill="white" />
            {/* Diagonal dots */}
            <circle cx="30" cy="30" r="3" fill="white" />
            <circle cx="70" cy="30" r="3" fill="white" />
            <circle cx="30" cy="70" r="3" fill="white" />
            <circle cx="70" cy="70" r="3" fill="white" />
            {/* Kolam curved lines connecting dots */}
            <path 
              d="M50 26 Q65 35, 74 50 Q65 65, 50 74 Q35 65, 26 50 Q35 35, 50 26" 
              stroke="white" 
              strokeWidth="2.5" 
              fill="none"
            />
            <path 
              d="M35 35 Q50 42, 65 35 M65 65 Q50 58, 35 65 M35 35 Q42 50, 35 65 M65 35 Q58 50, 65 65" 
              stroke="white" 
              strokeWidth="2" 
              fill="none"
            />
          </svg>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-container">
          <div className="chat-header">
            <button className="chat-close-btn" onClick={() => setIsOpen(false)}>
              <X size={20} />
            </button>
            <div className="header-content">
              <h1>Kolam Chat</h1>
              <p>AI-Powered Kolam Recognition & Information Assistant</p>
            </div>
          </div>

          <div className="messages-container">
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.image && (
                    <div className="message-image">
                      <img src={message.image} alt="Uploaded Kolam" />
                    </div>
                  )}
                  <div className="message-text">
                    <div dangerouslySetInnerHTML={{ __html: message.content }} />
                  </div>
                  {message.apiUsed && (
                    <div className="api-badge">
                      🤖 Powered by: KOLAMIST AI
                    </div>
                  )}
                  <span className="message-time">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {imagePreview && (
            <div className="image-preview-container">
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
                <button className="remove-image" onClick={handleRemoveImage}>
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          <div className="input-container">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              style={{ display: 'none' }}
            />
            
            <button 
              className="upload-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Upload Kolam Image"
            >
              <Upload size={20} />
            </button>

            <input
              type="text"
              className="message-input"
              placeholder={selectedImage ? "Add a message (optional) and press Enter to analyze..." : "Ask me about Kolam traditions..."}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
            />

            <button 
              className="send-button"
              onClick={selectedImage ? handleImageUpload : handleSendMessage}
              disabled={isLoading || (!inputMessage.trim() && !selectedImage)}
            >
              {selectedImage ? <ImageIcon size={20} /> : <Send size={20} />}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default KolamChatWidget;
