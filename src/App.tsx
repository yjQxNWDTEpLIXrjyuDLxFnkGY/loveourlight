import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { SoftSpherePage } from './tools/soft-sphere/SoftSpherePage'
import { WordCountPage } from './tools/word-count/WordCountPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="tools/word-count" element={<WordCountPage />} />
        <Route path="tools/soft-sphere" element={<SoftSpherePage />} />
      </Route>
    </Routes>
  )
}
