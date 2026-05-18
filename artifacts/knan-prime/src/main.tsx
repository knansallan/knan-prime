import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const envKey = (import.meta.env.VITE_OPENROUTER_API_KEY || '').trim().replace(/[^\x20-\x7E]/g, '');
if (!envKey || envKey.length < 10) {
  console.warn('[KNAN] VITE_OPENROUTER_API_KEY not set — user must enter key in Settings');
} else {
  console.log('[KNAN] API key loaded from env (' + envKey.length + ' chars)');
}

createRoot(document.getElementById('root')!).render(<App />);
