import { useState } from 'react';
import './App.css';
import ChatInterface from './components/ChatInterface';
import KolamBackground from './components/KolamBackground';

function App() {
  return (
    <div className="App">
      <KolamBackground />
      <ChatInterface />
    </div>
  );
}

export default App;
