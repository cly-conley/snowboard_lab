import { HashRouter } from 'react-router'
import { AppShell } from '../components/layout/AppShell'
import { AppRoutes } from './routes'

export function App() {
  return (
    <HashRouter>
      <AppShell>
        <AppRoutes />
      </AppShell>
    </HashRouter>
  )
}

export default App
