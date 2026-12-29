import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/base.css';
import './styles/shell.css';
import './styles/content.css';
import './styles/forms.css';
import './styles/modal.css';
import './styles/responsive.css';
import './styles/utilities.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element was not found.');

createRoot(rootElement).render(<StrictMode><App /></StrictMode>);
