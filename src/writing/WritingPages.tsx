import { Link } from 'react-router-dom'
import { writingPath } from '../site'
import { writingPieces } from './pieces'
import './writing.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'long',
  timeZone: 'UTC',
})

function WritingDate({ date }: { date: string }) {
  return <time className="writing-date" dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

export function WritingPage() {
  return (
    <section className="writing-main" aria-labelledby="writing-title">
      <h1 id="writing-title">writing</h1>
      <ul className="writing-list" role="list">
        {writingPieces.map(({ slug, title, date }) => (
          <li key={slug}>
            <Link to={`/${writingPath}/${slug}/`}>
              <span className="writing-list__title">{title}</span>
              <WritingDate date={date} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function WritingPiecePage({ piece }: { piece: (typeof writingPieces)[number] }) {
  return (
    <article className="writing-main writing-piece" aria-labelledby="piece-title">
      <h1 id="piece-title">{piece.title}</h1>
      <WritingDate date={piece.date} />
      {piece.text.split('\n\n').map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </article>
  )
}
