import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Clock, ChefHat, CheckCircle2, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const detectionResults = location.state?.detectionResults || [];
  
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (detectionResults.length > 0) {
      fetchRecommendations();
    }
  }, [detectionResults]);

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const payload = {
        detected_ingredients: detectionResults
      };
      
      const response = await axios.post('http://localhost:8000/api/recipes/recommend_recipes', payload);
      
      if (response.data.status === 'success') {
        setRecipes(response.data.recommendations);
      }
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const startCooking = (recipe) => {
    navigate(`/session/${recipe.recipe_id}`, { state: { recipe, detectionResults } });
  };

  if (detectionResults.length === 0) {
    return (
      <div className="flex-col items-center justify-center animate-fade-in" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2 style={{ marginBottom: 'var(--spacing-md)' }}>No Ingredients Detected</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>Please go back and upload an image of your ingredients.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Go to Home</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in delay-100">
      <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>Your <span style={{ color: 'var(--primary-color)' }}>Kitchen Dashboard</span></h1>
      
      <div className="grid grid-cols-3 gap-lg">
        {/* Left Column: Detected Ingredients */}
        <div style={{ gridColumn: 'span 1' }}>
          <div className="glass-panel" style={{ position: 'sticky', top: '20px' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>Detected Ingredients</h3>
            <ul style={{ listStyle: 'none' }}>
              {detectionResults.map((ing, idx) => (
                <li key={idx} className="flex justify-between items-center" style={{ padding: '8px 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <span style={{ fontWeight: '500', textTransform: 'capitalize' }}>{ing.item}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{ing.estimated_weight_formatted}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Recipe Recommendations */}
        <div style={{ gridColumn: 'span 2' }}>
          <h3 style={{ marginBottom: 'var(--spacing-md)' }}>Recommended for You</h3>
          {loading ? (
            <div className="flex justify-center" style={{ padding: '2rem' }}>Loading smart recommendations...</div>
          ) : recipes.length > 0 ? (
            <div className="flex-col gap-md">
              {recipes.map((recipe, idx) => (
                <div key={idx} className="glass-card flex-col gap-sm">
                  <div className="flex justify-between items-center">
                    <h4 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary-color)' }}>{recipe.recipe_name}</h4>
                    <span style={{ 
                      background: recipe.match_score >= 0.7 ? 'rgba(46, 196, 182, 0.2)' : 'rgba(255, 171, 0, 0.2)',
                      color: recipe.match_score >= 0.7 ? 'var(--secondary-color)' : '#ffab00',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold'
                    }}>
                      {Math.round(recipe.match_score * 100)}% Match
                    </span>
                  </div>
                  
                  <div className="flex gap-md" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    <span className="flex items-center gap-sm"><Clock size={16} /> {recipe.prep_time} mins</span>
                    <span className="flex items-center gap-sm"><ChefHat size={16} /> {recipe.missing_count} missing ingredients</span>
                  </div>

                  <div className="flex gap-sm" style={{ marginTop: 'var(--spacing-sm)' }}>
                    {recipe.matched_ingredients.map(ing => (
                      <span key={`have-${ing}`} className="flex items-center gap-sm" style={{ color: 'var(--secondary-color)', fontSize: '0.85rem' }}>
                        <CheckCircle2 size={14} /> {ing}
                      </span>
                    ))}
                    {recipe.missing_ingredients.map(ing => (
                      <span key={`miss-${ing}`} className="flex items-center gap-sm" style={{ color: '#ffab00', fontSize: '0.85rem' }}>
                        <AlertCircle size={14} /> {ing}
                      </span>
                    ))}
                  </div>

                  <button 
                    className="btn btn-secondary" 
                    style={{ marginTop: 'var(--spacing-sm)', alignSelf: 'flex-start' }}
                    onClick={() => startCooking(recipe)}
                  >
                    Start Cooking
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p>No suitable recipes found. Try adding more ingredients.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
