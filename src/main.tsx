import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { connectMockControl } from './app/providers/mockBridge'
import { store } from './app/store/store'
import { env } from './shared/config'
import './app/styles/global.css'

async function bootstrap() {
  if (env.useMocks) {
    // Mock API подключается динамически: при VITE_USE_MOCKS=false его код не попадает в сборку приложения
    const { startMockApi, mockControl } = await import('./mocks/browser')
    await startMockApi()
    connectMockControl(store, mockControl)
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App store={store} />
    </StrictMode>,
  )
}

void bootstrap()
