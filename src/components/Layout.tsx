import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { site, toolPaths, writingPath } from '../site'
import { writingPieces } from '../writing/pieces'
import './Layout.css'

export function Layout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const [, section, slug] = pathname.split('/')
  const isWriting = section === writingPath
  const writingTitle = isWriting ? writingPieces.find((piece) => piece.slug === slug)?.title ?? 'writing' : ''

  useEffect(() => {
    document.title = writingTitle ? `${writingTitle} · ${site.name}` : site.name
  }, [writingTitle])

  return (
    <div className="shell">
      <header className={`shell__header ${isHome ? 'shell__header--home' : ''}`}>
        <Link to="/" className="shell__mark" aria-label={site.name}>
          {site.name}
        </Link>
        {!isHome && (
          <nav className="shell__nav" aria-label="main navigation">
            <Link to="/tools/word-count">word count</Link>
            <Link to="/tools/soft-sphere">soft sphere</Link>
            <Link to={`/${toolPaths.compoundInterest}`}>compound interest</Link>
            <Link to={`/${toolPaths.mdViewer}`}>.md viewer</Link>
            <Link to={`/${toolPaths.usageLimit}`}>usage limits</Link>
            <Link to={`/${writingPath}/`}>writing</Link>
          </nav>
        )}
      </header>
      <main className={`shell__main${isHome || isWriting ? '' : ' shell__main--tool'}`}>
        <Outlet />
      </main>
      {!isHome && !isWriting && (
        <footer className="shell__footer">
          these tools have been tested but can still make mistakes.
        </footer>
      )}
    </div>
  )
}
