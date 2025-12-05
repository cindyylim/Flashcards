import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import './App.css';
import { useAuthStore } from './useAuthStore';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import DecksPage from './DecksPage';
import FlashcardsPage from './FlashcardsPage';
import ReviewPage from './ReviewPage';
import ImportExportPage from './ImportExportPage';
import ProtectedRoute from './ProtectedRoute';

function App() {
  const checkAuth = useAuthStore(state => state.checkAuth);

  React.useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <div className="App">
        <nav className="nav">
          <ul>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
            <li><Link to="/decks">My Decks</Link></li>
            <li><Link to="/import-export">Import/Export</Link></li>
          </ul>
        </nav>
        <div className="container">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/decks" element={<ProtectedRoute><DecksPage /></ProtectedRoute>} />
            <Route path="/decks/:deckId/flashcards" element={<ProtectedRoute><FlashcardsPage /></ProtectedRoute>} />
            <Route path="/review/:deckId" element={<ProtectedRoute><ReviewPage /></ProtectedRoute>} />
            <Route path="/import-export" element={<ProtectedRoute><ImportExportPage /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
