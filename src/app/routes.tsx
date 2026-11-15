import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Home } from '../pages/Home'

const Simulator = lazy(() => import('../pages/Simulator').then((m) => ({ default: m.Simulator })))
const Lessons = lazy(() => import('../pages/Lessons').then((m) => ({ default: m.Lessons })))
const Comparison = lazy(() => import('../pages/Comparison').then((m) => ({ default: m.Comparison })))
const PracticeLab = lazy(() => import('../pages/PracticeLab').then((m) => ({ default: m.PracticeLab })))

export function AppRoutes() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading…</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/simulator" element={<Simulator />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/lessons/:lessonId" element={<Lessons />} />
        <Route path="/comparison" element={<Comparison />} />
        <Route path="/practice" element={<PracticeLab />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Suspense>
  )
}
