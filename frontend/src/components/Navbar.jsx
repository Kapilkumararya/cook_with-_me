import { Link } from 'react-router-dom';
import { ChefHat } from 'lucide-react';

const Navbar = () => {
  return (
    <nav style={{ padding: 'var(--spacing-md) 0', borderBottom: '1px solid var(--border-color)', marginBottom: 'var(--spacing-xl)' }}>
      <div className="container flex justify-between items-center">
        <Link to="/" className="flex items-center gap-sm" style={{ color: 'var(--text-primary)' }}>
          <ChefHat size={32} color="var(--primary-color)" />
          <h2 style={{ margin: 0 }}>CookWith<span style={{ color: 'var(--primary-color)' }}>Me</span></h2>
        </Link>
        <div className="flex gap-md">
          <Link to="/" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Home</Link>
          <Link to="/dashboard" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>My Recipes</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
