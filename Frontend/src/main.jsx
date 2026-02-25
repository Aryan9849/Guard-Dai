import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import ClientContext from './context/ClientContext.jsx';
import GuardContext from './context/GuardContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GuardContext> 
    <ClientContext>
    <BrowserRouter>
      <App />
    </BrowserRouter>
    </ClientContext>
    </GuardContext>
  </StrictMode>,
)
