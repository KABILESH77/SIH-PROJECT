import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { FiSend, FiUpload, FiX, FiImage } from 'react-icons/fi';
import './ChatInterface.css';

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      content: '🙏 Welcome to Kolam Chat! I\'m your AI assistant specialized in Kolam art. Upload a Kolam image to identify its type, or ask me any questions about Kolam traditions, history, and techniques.',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentKolamType, setCurrentKolamType] = useState(null);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Utility function to extract Kolam name without state suffix
  const extractKolamName = (fullName) => {
    if (!fullName) return '';
    // Split by underscore and take only the first part (Kolam name)
    return fullName.split('_')[0];
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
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

    // Capture user's message if provided
    const userTextMessage = inputMessage.trim();
    setInputMessage(''); // Clear input immediately

    // Add user message with image
    const userContent = userTextMessage || 'Uploaded Kolam image for identification';

    setMessages(prev => [...prev, {
      type: 'user',
      content: userContent,
      image: imagePreview,
      timestamp: new Date()
    }]);

    try {
      // Step 1: Verify if image is a Kolam and predict type using ML model
      const predictResponse = await axios.post('/api/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Check if image was verified as a Kolam
      if (predictResponse.data.isKolam === false) {
        // Image is not a Kolam - show verification message
        setMessages(prev => [...prev, {
          type: 'bot',
          content: `❌ <strong style="color: #D4AF37; font-size: 18px;">Not a Kolam Pattern</strong><br/><br/>
                   <div style="font-family: 'Times New Roman', serif; line-height: 1.8;">
                   Please upload a Kolam image. The given image is not a Kolam.<br/><br/>
                   <em>Reason:</em> ${predictResponse.data.verification?.reason || 'Image does not match Kolam characteristics'}<br/><br/>
                   <em>Confidence:</em> ${predictResponse.data.verification?.confidence || 'High'}<br/><br/>
                   <em>Verified by:</em> ${predictResponse.data.verification?.apiUsed || 'Mistral Vision'}
                   </div>`,
          timestamp: new Date()
        }]);
        
        // Clear image selection
        setSelectedImage(null);
        setImagePreview(null);
        setIsLoading(false);
        return;
      }

      // Image is verified as a Kolam - proceed with classification
      const { prediction } = predictResponse.data;
      const kolamType = prediction.kolamType;
      setCurrentKolamType(kolamType);

      // Extract only the Kolam name (before underscore or state name)
      const kolamName = extractKolamName(kolamType);

      // Add prediction result
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `✨ I've identified this as a <strong style="color: #FF6B6B; font-size: 17px;">${kolamName}</strong> Kolam!`,
        timestamp: new Date()
      }]);

      // Step 2: Get response based on whether user provided a prompt
      if (userTextMessage) {
        // If user provided a text prompt, answer their specific question
        const promptResponse = await axios.post('/api/chat', {
          kolamType: kolamType,
          userMessage: userTextMessage,
        });

        const promptApiUsed = promptResponse.data.apiUsed || 'Unknown';

        setMessages(prev => [...prev, {
          type: 'bot',
          content: promptResponse.data.response,
          apiUsed: promptApiUsed,
          timestamp: new Date()
        }]);
      } else {
        // If no prompt, get general information about the Kolam
        const generalInfoResponse = await axios.post('/api/chat', {
          kolamType: kolamType,
        });

        const generalApiUsed = generalInfoResponse.data.apiUsed || 'Unknown';

        setMessages(prev => [...prev, {
          type: 'bot',
          content: generalInfoResponse.data.response,
          apiUsed: generalApiUsed,
          timestamp: new Date()
        }]);
      }

      // Clear image selection
      handleRemoveImage();

    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `❌ Sorry, I encountered an error: ${error.response?.data?.message || error.message}. Please make sure the ML model is running and try again.`,
        timestamp: new Date()
      }]);
      // Clear image selection on error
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

    // Add user message
    setMessages(prev => [...prev, {
      type: 'user',
      content: userMsg,
      timestamp: new Date()
    }]);

    try {
      // Get response from Gemini API
      const response = await axios.post('/api/chat', {
        kolamType: currentKolamType,
        userMessage: userMsg
      });

      const apiUsed = response.data.apiUsed || 'Unknown';

      // Add bot response with API source
      setMessages(prev => [...prev, {
        type: 'bot',
        content: response.data.response,
        apiUsed: apiUsed,
        timestamp: new Date()
      }]);

    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `❌ Sorry, I encountered an error: ${error.response?.data?.message || error.message}`,
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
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
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-content">
          <h1>🎨 Kolam Chat</h1>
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
                  🤖 Powered by:"KOLAMIST AI"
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
              <FiX />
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
          <FiUpload />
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
          {selectedImage ? <FiImage /> : <FiSend />}
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
