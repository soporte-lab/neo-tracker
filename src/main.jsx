import React from 'react'
import ReactDOM from 'react-dom/client'
// Fuentes servidas desde la propia app (antes Google Fonts, un tercero en cada apertura).
// Solo los subconjuntos latino y árabe (los demás no se usan).
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/oswald/latin-500.css'
import '@fontsource/oswald/latin-600.css'
import '@fontsource/oswald/latin-700.css'
import '@fontsource/jetbrains-mono/latin-400.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import '@fontsource/jetbrains-mono/latin-600.css'
import '@fontsource/almarai/arabic-400.css'
import '@fontsource/almarai/arabic-700.css'
import '@fontsource/almarai/latin-400.css'
import '@fontsource/almarai/latin-700.css'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
