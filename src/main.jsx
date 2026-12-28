import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
// Loaded up front, not lazily: Back to a page only keeps its place if the page is drawn before the browser restores the scroll.
import Page from './pages/Page.jsx'
import { pageOf } from './pages/names.js'

const page = pageOf(location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {page ? <Page name={page} /> : <App />}
  </StrictMode>,
)
