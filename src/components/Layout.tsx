import { Link, Outlet, useLocation } from 'react-router-dom'
import { site, toolPaths } from '../site'
import './Layout.css'

export function Layout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'

  return (
    <div className="shell">
      <header className={`shell__header ${isHome ? 'shell__header--home' : ''}`}>
        <Link to="/" className="shell__mark" aria-label={site.name}>
          {site.name}
        </Link>
        {!isHome && (
          <nav className="shell__nav" aria-label="tools">
            <Link to="/tools/word-count">word count</Link>
            <Link to="/tools/soft-sphere">soft sphere</Link>
            <Link to={`/${toolPaths.compoundInterest}`}>compound interest</Link>
            <Link to={`/${toolPaths.mdViewer}`}>.md viewer</Link>
            <Link to={`/${toolPaths.usageLimit}`}>usage limits</Link>
          </nav>
        )}
      </header>
      <main className={`shell__main${isHome ? '' : ' shell__main--tool'}`}>
        <Outlet />
      </main>
      {!isHome && (
        <footer className="shell__footer">
          these tools have been tested but can still make mistakes.
        </footer>
      )}
    </div>
  )
}
