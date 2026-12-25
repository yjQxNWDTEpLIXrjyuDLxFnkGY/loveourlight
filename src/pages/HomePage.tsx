import { Link } from 'react-router-dom'
import { site, toolPaths, writingPath } from '../site'
import './HomePage.css'

export function HomePage() {
  return (
    <section className="hero" aria-labelledby="site-title">
      <div className="hero__glow" aria-hidden="true" />
      <h1 id="site-title" className="hero__title">
        {site.name}
      </h1>
      <p className="hero__line">{site.tagline}</p>
      <div className="hero__cta">
        <Link className="hero__link" to="/tools/word-count">
          word count
        </Link>
        <Link className="hero__link" to="/tools/soft-sphere">
          soft sphere
        </Link>
        <Link className="hero__link" to={`/${toolPaths.compoundInterest}`}>
          compound interest
        </Link>
        <Link className="hero__link" to={`/${toolPaths.mdViewer}`}>
          .md viewer
        </Link>
        <Link className="hero__link" to={`/${toolPaths.usageLimit}`}>
          usage limits
        </Link>
        <Link className="hero__link" to={`/${writingPath}/`}>
          writing
        </Link>
      </div>
    </section>
  )
}
