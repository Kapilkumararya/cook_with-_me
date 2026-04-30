import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import CookingSession from './pages/CookingSession';
import Navbar from './components/Navbar';
import './index.css';

function App() {
  return (
    <Router>
      <Navbar />
      <main className="container flex-col" style={{ flex: 1, paddingBottom: '2rem' }}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/session/:recipeId" element={<CookingSession />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
