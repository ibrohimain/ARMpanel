import { Link } from 'react-router-dom'
import { useLiveArticles } from '../hooks/useAdminSync.ts'
import { prettyDate } from '../lib/format.ts'
import { usePageTitle } from '../lib/title.ts'

export function NewsPage() {
  usePageTitle('Yangiliklar')
  const articles = useLiveArticles()
  return (
    <div className="page">
      <header className="section-head">
        <div>
          <p className="kicker">E’lonlar</p>
          <h1>Yangiliklar</h1>
        </div>
      </header>
      <p className="lead">E’lonlarni hisobsiz o‘qing. Tizim yangiliklari admin paneldan yangilanadi.</p>
      <div className="news-list">
        {articles.map((article) => (
          <article key={article.id} className="news-card">
            {article.coverImage ? (
              <img className="news-cover" src={article.coverImage} alt="" width={640} height={360} loading="lazy" />
            ) : null}
            <div className="news-card-body">
              <time dateTime={article.date}>{prettyDate(article.date)}</time>
              <h2>
                <Link to={`/yangiliklar/${article.id}`}>{article.title}</Link>
              </h2>
              <p className="meta">
                {article.author ? <span>{article.author}</span> : null}
                {article.publisher ? <span>{article.publisher}</span> : null}
                {article.year ? <span>{article.year}</span> : null}
              </p>
              <p>{article.lead}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
