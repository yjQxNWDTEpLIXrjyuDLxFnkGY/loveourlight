import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { toolPaths } from './site'
import { SoftSpherePage } from './tools/soft-sphere/SoftSpherePage'
import { WordCountPage } from './tools/word-count/WordCountPage'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path={toolPaths.wordCount} element={<WordCountPage />} />
        <Route path={toolPaths.softSphere} element={<SoftSpherePage />} />
      </Route>
    </Routes>
  )
}
