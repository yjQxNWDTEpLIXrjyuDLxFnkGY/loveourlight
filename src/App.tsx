import { MarkdownViewer } from './tools/md-viewer/MarkdownViewer'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { HomePage } from './pages/HomePage'
import { toolPaths, writingPath } from './site'
import { CompoundInterestPage } from './tools/compound-interest/CompoundInterestPage'
import { SoftSpherePage } from './tools/soft-sphere/SoftSpherePage'
import { UsageLimitPage } from './tools/usage-limit/UsageLimitPage'
import { WordCountPage } from './tools/word-count/WordCountPage'
import { writingPieces } from './writing/pieces'
import { WritingPage, WritingPiecePage } from './writing/WritingPages'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path={toolPaths.wordCount} element={<WordCountPage />} />
        <Route path={toolPaths.softSphere} element={<SoftSpherePage />} />
        <Route path={toolPaths.compoundInterest} element={<CompoundInterestPage />} />
        <Route path={toolPaths.usageLimit} element={<UsageLimitPage />} />
        <Route path={toolPaths.mdViewer} element={<MarkdownViewer />} />
        <Route path={writingPath}>
          <Route index element={<WritingPage />} />
          {writingPieces.map((piece) => (
            <Route key={piece.slug} path={piece.slug} element={<WritingPiecePage piece={piece} />} />
          ))}
        </Route>
      </Route>
    </Routes>
  )
}
