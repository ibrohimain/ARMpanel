import { Link, useParams } from 'react-router-dom'
import { findArticle } from '../data/content.ts'
import { prettyDate } from '../lib/format.ts'
import { usePageTitle } from '../lib/title.ts'

export function ArticlePage() {
  const { articleId } = useParams()
  const article = findArticle(articleId ?? '')
  usePageTitle(article?.title ?? 'Yangilik')

  if (!article) {
    return (
      <div className="page">
        <h1>E’lon topilmadi</h1>
        <Link to="/yangiliklar">Yangiliklarga qaytish</Link>
      </div>
    )
  }

  return (
    <article className="page prose">
      <p className="kicker">
        <time dateTime={article.date}>{prettyDate(article.date)}</time>
      </p>
      {article.coverImage ? (
        <img className="article-cover" src={article.coverImage} alt="" width={1200} height={640} />
      ) : null}
      <h1>{article.title}</h1>
      <p className="meta">
        {article.author ? <span>{article.author}</span> : null}
        {article.publisher ? <span>{article.publisher}</span> : null}
        {article.year ? <span>{article.year}</span> : null}
      </p>
      <p className="lead">{article.lead}</p>
      {article.extraInfo ? <p>{article.extraInfo}</p> : null}
      <p>{article.body}</p>
      <Link className="btn btn-ghost" to="/yangiliklar">
        Barcha yangiliklar
      </Link>
    </article>
  )
}
