import { Bookmark, CircleCheck, Clock, Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Icon } from '@/components/ui/Icon'
import { isCategoryId, lessonsIn } from '@/features/education/catalog'
import { useLessonContent, useProgress } from '@/features/education/hooks'

/** The lessons in one category, with what is done, what is saved, and a warning on unreviewed ones. */
export default function LearnCategory() {
  const { category } = useParams()
  const { t } = useTranslation()
  const content = useLessonContent()
  const progress = useProgress()

  if (!isCategoryId(category)) return <Navigate to="/learn" replace />
  const lessons = lessonsIn(category)
  const done = new Set(progress.data?.completed ?? [])
  const saved = new Set(progress.data?.bookmarks ?? [])

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div>
        <h2 className="text-h1">{t(`learn.categories.${category}.name`)}</h2>
        <p className="mt-1 text-body text-plum-muted">
          {t(`learn.categories.${category}.description`)}
        </p>
      </div>

      {lessons.some((lesson) => !lesson.reviewed) ? (
        <Card role="note" tone="peach" className="flex items-start gap-3">
          <Icon icon={Scale} size="inline" className="mt-1 shrink-0" />
          <p className="text-small">{t('learn.unreviewed')}</p>
        </Card>
      ) : null}

      <ul className="flex flex-col gap-3">
        {lessons.map((lesson) => {
          const text = content.data?.[lesson.id as keyof typeof content.data]
          return (
            <li key={lesson.id}>
              <Link
                to={`/learn/${category}/${lesson.id}`}
                className="flex flex-col gap-2 rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:bg-peach"
              >
                <span className="text-h2 font-semibold">{text?.title ?? '…'}</span>
                {text ? <span className="text-small text-plum-muted">{text.summary}</span> : null}
                <span className="flex flex-wrap gap-2">
                  <Badge icon={Clock}>{t('learn.minutes', { count: lesson.minutes })}</Badge>
                  {done.has(lesson.id) ? (
                    <Badge tone="success" icon={CircleCheck}>
                      {t('learn.completed')}
                    </Badge>
                  ) : null}
                  {saved.has(lesson.id) ? (
                    <Badge icon={Bookmark}>{t('learn.savedBadge')}</Badge>
                  ) : null}
                  {lesson.reviewed ? null : <Badge tone="stale">{t('learn.notReviewed')}</Badge>}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
