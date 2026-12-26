import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/400.css'
import '@fontsource/dm-sans/600.css'
import '@fontsource/dm-sans/700.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/700.css'
import './index.css'
import AmbientField from './components/AmbientField'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import {Provider} from "react-redux"
import store from './redux/store.js'
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
 <Provider store={store}>
    <AmbientField />
    <div className="app-content"><App /></div>
 </Provider>
  </BrowserRouter>
)
