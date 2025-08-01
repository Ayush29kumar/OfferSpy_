import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SubmitOffer from './pages/SubmitOffer';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <h1>🕵️ OfferSpy</h1>
          <p>AI-Powered Offer Verification Platform</p>
        </header>
        
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/submit" element={<SubmitOffer />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function HomePage() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Welcome to OfferSpy!</h2>
      <p>Share and verify retail offers with AI-powered verification.</p>
      <div style={{ marginTop: '2rem' }}>
        <a 
          href="/submit" 
          style={{
            background: '#007bff',
            color: 'white',
            padding: '1rem 2rem',
            textDecoration: 'none',
            borderRadius: '5px',
            display: 'inline-block'
          }}
        >
          Submit an Offer
        </a>
      </div>
      
      <div style={{ marginTop: '3rem' }}>
        <h3>🔗 Quick Links</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li><a href="http://localhost:5000">Backend API</a></li>
          <li><a href="http://localhost:5000/health">API Health Check</a></li>
          <li><a href="http://localhost:5001/health">AI Service Health</a></li>
        </ul>
      </div>
    </div>
  );
}

export default App;
