import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Matches the original site's progressive-enhancement hook.
document.documentElement.classList.add('js');

// Note: StrictMode is intentionally omitted. The animation layer is a faithful
// port of the original imperative canvas/carousel code; every effect cleans up
// after itself, but double-invocation in dev adds no value here.
createRoot(document.getElementById('root')!).render(<App />);
