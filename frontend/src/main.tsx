import '@fontsource/hanken-grotesk/400.css'
import '@fontsource/hanken-grotesk/500.css'
import '@fontsource/hanken-grotesk/600.css'
import '@fontsource/playfair-display/500-italic.css'
import '@fontsource/playfair-display/700.css'
import './estilos/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { App } from './App'
import { ProvedorTema } from './contextos/Tema'

// HashRouter: os links funcionam em hospedagem estática, como o GitHub Pages
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProvedorTema>
      <HashRouter>
        <App />
      </HashRouter>
    </ProvedorTema>
  </StrictMode>,
)
