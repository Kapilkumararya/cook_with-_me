import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Camera, ArrowRight } from 'lucide-react';
import axios from 'axios';

const LandingPage = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    console.log('[FRONTEND] File selected:', selectedFile?.name, 'Size:', selectedFile?.size, 'Type:', selectedFile?.type);
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
        console.log('[FRONTEND] handleAnalyze called, but no file is selected.');
        return;
    }
    
    console.log('[FRONTEND] Starting analysis process...');
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    console.log('[FRONTEND] FormData created and file appended.');

    try {
      console.log('[FRONTEND] Sending POST request to http://localhost:8000/api/vision/detect...');
      const response = await axios.post('http://localhost:8000/api/vision/detect', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log('[FRONTEND] Received response from backend:', response.data);
      
      if (response.data.status === 'success') {
        console.log('[FRONTEND] Success! Navigating to dashboard with results:', response.data.summary);
        navigate('/dashboard', { state: { detectionResults: response.data.summary } });
      } else {
        console.warn('[FRONTEND] Backend returned an error status:', response.data.message);
        alert('Failed to detect ingredients: ' + (response.data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('[FRONTEND] Error caught during Axios request:', error);
      alert('Error connecting to the detection service. Is the backend running?');
    } finally {
      console.log('[FRONTEND] Analysis process finished.');
      setLoading(false);
    }
  };

  return (
    <div className="flex-col items-center justify-center animate-fade-in" style={{ textAlign: 'center', flex: 1, padding: '4rem 0' }}>
      <h1 style={{ fontSize: '3.5rem', marginBottom: 'var(--spacing-md)' }}>
        What's in your <span style={{ color: 'var(--primary-color)' }}>kitchen?</span>
      </h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: 'var(--spacing-xl)' }}>
        Snap a picture of your ingredients and let our AI create the perfect recipe for you. Real-time assistance and collaborative cooking included.
      </p>

      <div className="glass-panel" style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
        {!preview ? (
          <label 
            className="flex-col items-center justify-center" 
            style={{ 
              width: '100%', 
              height: '300px', 
              border: '2px dashed var(--border-color)', 
              borderRadius: 'var(--border-radius)', 
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-color)'}
            onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            <UploadCloud size={64} color="var(--text-secondary)" style={{ marginBottom: 'var(--spacing-sm)' }} />
            <h3 style={{ margin: 0 }}>Click to upload</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>or drag and drop an image</p>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
          </label>
        ) : (
          <div style={{ width: '100%', position: 'relative' }}>
            <img src={preview} alt="Preview" style={{ width: '100%', height: '300px', objectFit: 'cover', borderRadius: 'var(--border-radius)' }} />
            <button 
              className="btn btn-secondary" 
              style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', border: 'none', padding: '8px' }}
              onClick={() => { setFile(null); setPreview(null); }}
            >
              Change Image
            </button>
          </div>
        )}

        <button 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '16px', fontSize: '1.2rem' }} 
          disabled={!file || loading}
          onClick={handleAnalyze}
        >
          {loading ? 'Analyzing with YOLOv8...' : (
            <>
              <Camera size={24} />
              Analyze Ingredients
              <ArrowRight size={24} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default LandingPage;
