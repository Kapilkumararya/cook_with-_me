import { useState, useEffect, useRef } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import { Send, Users, Bot, MessageSquare } from 'lucide-react';

const CookingSession = () => {
  const location = useLocation();
  const { recipeId } = useParams();
  
  const recipe = location.state?.recipe;
  const detectionResults = location.state?.detectionResults || [];
  
  // Chatbot State
  const [chatHistory, setChatHistory] = useState([{ role: 'assistant', content: `Hi! I'm your AI chef. I see you're making ${recipe?.recipe_name || 'a dish'}. How can I help you?` }]);
  const [botMessage, setBotMessage] = useState('');
  const [botLoading, setBotLoading] = useState(false);
  const botEndRef = useRef(null);

  // Collab State
  const [collabMessages, setCollabMessages] = useState([]);
  const [collabInput, setCollabInput] = useState('');
  const [ws, setWs] = useState(null);
  const collabEndRef = useRef(null);
  const [clientId] = useState(`Chef_${Math.floor(Math.random() * 1000)}`);

  // Scroll to bottom of chats
  useEffect(() => { botEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatHistory]);
  useEffect(() => { collabEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [collabMessages]);

  // Setup WebSocket for Collab
  useEffect(() => {
    const sessionId = recipeId || 'default_session';
    const socket = new WebSocket(`ws://localhost:8000/api/collab/ws/${sessionId}/${clientId}`);
    
    socket.onmessage = (event) => {
      setCollabMessages(prev => [...prev, event.data]);
    };
    
    setWs(socket);
    
    return () => {
      socket.close();
    };
  }, [recipeId, clientId]);

  const handleBotSubmit = async (e) => {
    e.preventDefault();
    if (!botMessage.trim()) return;

    const userMsg = botMessage;
    const newHistory = [...chatHistory, { role: 'user', content: userMsg }];
    setChatHistory(newHistory);
    setBotMessage('');
    setBotLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/ai/chat', {
        messages: newHistory,
        recipe_context: recipe,
        detected_ingredients: detectionResults
      });
      
      if (response.data.reply) {
        setChatHistory(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
      }
    } catch (error) {
      setChatHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I am having trouble connecting to my brain right now.' }]);
    } finally {
      setBotLoading(false);
    }
  };

  const handleCollabSubmit = (e) => {
    e.preventDefault();
    if (!collabInput.trim() || !ws) return;
    
    ws.send(collabInput);
    setCollabInput('');
  };

  if (!recipe) return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Recipe not found. Please go back to Dashboard.</div>;

  return (
    <div className="animate-fade-in delay-200" style={{ height: 'calc(100vh - 120px)' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <h1 style={{ margin: 0 }}>Cooking: <span style={{ color: 'var(--primary-color)' }}>{recipe.recipe_name}</span></h1>
        <div className="flex items-center gap-sm" style={{ color: 'var(--secondary-color)', background: 'rgba(46, 196, 182, 0.1)', padding: '8px 16px', borderRadius: '50px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--secondary-color)' }}></div>
          Session Active
        </div>
      </div>

      <div className="grid grid-cols-3 gap-lg" style={{ height: 'calc(100% - 60px)' }}>
        
        {/* Left: Recipe Instructions */}
        <div className="glass-panel flex-col" style={{ gridColumn: 'span 1', height: '100%', overflowY: 'auto' }}>
          <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>Recipe Details</h3>
          
          <h4 style={{ color: 'var(--primary-color)' }}>Ingredients Required</h4>
          <ul style={{ paddingLeft: '20px', marginBottom: 'var(--spacing-lg)' }}>
            {recipe.matched_ingredients.map(ing => <li key={`m-${ing}`}>{ing}</li>)}
            {recipe.missing_ingredients.map(ing => <li key={`miss-${ing}`} style={{ color: 'var(--text-secondary)' }}>{ing} (missing)</li>)}
          </ul>

          <h4 style={{ color: 'var(--primary-color)' }}>Instructions</h4>
          <div className="flex-col gap-md">
            <div className="glass-card" style={{ background: 'rgba(0,0,0,0.2)' }}>1. Prepare all ingredients as listed.</div>
            <div className="glass-card" style={{ background: 'rgba(0,0,0,0.2)' }}>2. Follow standard cooking procedures for {recipe.cuisine_type} cuisine.</div>
            <div className="glass-card" style={{ background: 'rgba(0,0,0,0.2)' }}>3. Serve hot and enjoy!</div>
          </div>
        </div>

        {/* Right: AI & Collab */}
        <div className="flex-col gap-lg" style={{ gridColumn: 'span 2', height: '100%' }}>
          
          {/* AI Chatbot */}
          <div className="glass-panel flex-col" style={{ flex: 1, height: '50%', padding: 0, overflow: 'hidden' }}>
            <div className="flex items-center gap-sm" style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
              <Bot color="var(--primary-color)" />
              <h3 style={{ margin: 0 }}>AI Chef Assistant</h3>
            </div>
            
            <div className="flex-col" style={{ flex: 1, padding: 'var(--spacing-md)', overflowY: 'auto', gap: 'var(--spacing-md)' }}>
              {chatHistory.map((msg, idx) => (
                <div key={idx} style={{ 
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'linear-gradient(135deg, var(--primary-color), #ff4a00)' : 'var(--glass-bg)',
                  padding: '10px 16px',
                  borderRadius: '16px',
                  borderBottomRightRadius: msg.role === 'user' ? 0 : '16px',
                  borderBottomLeftRadius: msg.role === 'assistant' ? 0 : '16px',
                  maxWidth: '80%'
                }}>
                  {msg.content}
                </div>
              ))}
              {botLoading && <div style={{ color: 'var(--text-secondary)', alignSelf: 'flex-start' }}>AI is thinking...</div>}
              <div ref={botEndRef} />
            </div>

            <form onSubmit={handleBotSubmit} className="flex gap-sm" style={{ padding: 'var(--spacing-md)', borderTop: '1px solid var(--border-color)' }}>
              <input 
                type="text" 
                className="input-field" 
                style={{ flex: 1, margin: 0 }} 
                placeholder="Ask for substitute ingredients, tips, etc."
                value={botMessage}
                onChange={e => setBotMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)' }}>
                <Send size={20} />
              </button>
            </form>
          </div>

          {/* Collaborative Cooking */}
          <div className="glass-panel flex-col" style={{ flex: 1, height: '50%', padding: 0, overflow: 'hidden' }}>
            <div className="flex items-center gap-sm" style={{ padding: 'var(--spacing-md)', borderBottom: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
              <Users color="var(--secondary-color)" />
              <h3 style={{ margin: 0 }}>Cooking with Friends (Session)</h3>
            </div>

            <div className="flex-col" style={{ flex: 1, padding: 'var(--spacing-md)', overflowY: 'auto', gap: 'var(--spacing-sm)' }}>
              {collabMessages.map((msg, idx) => {
                const isSystem = msg.startsWith('System:');
                const isMe = msg.startsWith(`${clientId}:`);
                
                return (
                  <div key={idx} style={{
                    alignSelf: isSystem ? 'center' : (isMe ? 'flex-end' : 'flex-start'),
                    fontSize: isSystem ? '0.85rem' : '1rem',
                    color: isSystem ? 'var(--text-secondary)' : 'var(--text-primary)',
                    background: isSystem ? 'transparent' : (isMe ? 'rgba(46, 196, 182, 0.2)' : 'var(--glass-bg)'),
                    padding: isSystem ? '4px' : '8px 12px',
                    borderRadius: '8px'
                  }}>
                    {msg}
                  </div>
                );
              })}
              <div ref={collabEndRef} />
            </div>

            <form onSubmit={handleCollabSubmit} className="flex gap-sm" style={{ padding: 'var(--spacing-md)', borderTop: '1px solid var(--border-color)' }}>
              <input 
                type="text" 
                className="input-field" 
                style={{ flex: 1, margin: 0 }} 
                placeholder="Message other cooks..."
                value={collabInput}
                onChange={e => setCollabInput(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)' }}>
                <MessageSquare size={20} />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CookingSession;
