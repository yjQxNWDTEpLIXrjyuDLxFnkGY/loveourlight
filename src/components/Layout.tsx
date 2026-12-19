import { Link, Outlet, useLocation } from 'react-router-dom'
import { site } from '../site'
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
          </nav>
        )}
      </header>
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  )
}
