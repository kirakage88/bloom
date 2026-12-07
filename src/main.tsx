import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { isWidgetKind } from './lib/widgets'
import { Widget } from './widgets/Widget'
import { registerServiceWorker } from './lib/registerSw'
import './index.css'

// A desktop widget is its own small window: the same files, opened with ?widget=<kind>. It gets none
// of the app around it, so it never rings alarms or writes data.
const param = new URLSearchParams(window.location.search).get('widget')
const widget = isWidgetKind(param) ? param : null
if (widget) document.documentElement.dataset.widget = widget

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {widget ? (
      <Widget kind={widget} />
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>,
)

if (!widget) registerServiceWorker()
