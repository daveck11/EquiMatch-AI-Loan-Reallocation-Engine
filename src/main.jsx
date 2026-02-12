import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BlackboardProvider } from './agents/Blackboard.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BlackboardProvider>
      <App />
    </BlackboardProvider>
  </StrictMode>,
)
