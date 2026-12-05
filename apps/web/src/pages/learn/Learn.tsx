import { Bookmark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { IconTile } from '@/components/ui/IconTile'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { CATEGORY_IDS, LESSONS, findLesson, lessonsIn } from '@/features/education/catalog'
import { CATEGORY_ICONS } from '@/features/education/icons'
import { useLessonContent, useProgress } from '@/features/education/hooks'

/** The lesson library: eight categories with progress, and the lessons you saved (FR-EDU-01/06). */
export default function Learn() {
  const { t } = useTranslation()
  const progress = useProgress()
  const content = useLessonContent()

  if (progress.isError) return <ErrorState onRetry={() => void progress.refetch()} />
  const done = new Set(progress.data?.completed ?? [])
  const saved = (progress.data?.bookmarks ?? [])
    .map(findLesson)
    .filter((lesson) => lesson !== undefined)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <p className="text-body text-plum-muted">{t('learn.intro')}</p>
        {progress.data ? (
          <div className="mt-3">
            <p className="tabular text-small text-plum-muted">
              {t('learn.progress', { done: done.size, total: LESSONS.length })}
            </p>
            <ProgressBar
              value={done.size}
              max={LESSONS.length}
              label={t('learn.progressLabel')}
              className="mt-1"
            />
          </div>
        ) : null}
      </div>

      {saved.length > 0 ? (
        <section aria-labelledby="saved-title" className="flex flex-col gap-3">
          <h2 id="saved-title" className="flex items-center gap-2">
            <Icon icon={Bookmark} size="inline" />
            {t('learn.saved')}
          </h2>
          <ul className="flex flex-col gap-2">
            {saved.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  to={`/learn/${lesson.category}/${lesson.id}`}
                  className="block rounded-btn border border-line bg-surface px-4 py-3 text-body hover:bg-peach"
                >
                  {content.data?.[lesson.id as keyof typeof content.data]?.title ?? lesson.id}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {progress.isPending ? (
        <SkeletonGroup className="grid gap-3 sm:grid-cols-2">
          {CATEGORY_IDS.map((id) => (
            <Skeleton key={id} className="h-28 w-full rounded-card" />
          ))}
        </SkeletonGroup>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {CATEGORY_IDS.map((category) => {
            const lessons = lessonsIn(category)
            const finished = lessons.filter((lesson) => done.has(lesson.id)).length
            return (
              <li key={category}>
                <Link
                  to={`/learn/${category}`}
                  className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-5 transition-colors duration-150 hover:bg-peach"
                >
                  <div className="flex items-center gap-3">
                    <IconTile icon={CATEGORY_ICONS[category]} />
                    <span className="text-body font-semibold">
                      {t(`learn.categories.${category}.name`)}
                    </span>
                  </div>
                  <p className="text-small text-plum-muted">
                    {t(`learn.categories.${category}.description`)}
                  </p>
                  <p className="tabular mt-auto text-small text-plum-muted">
                    {t('learn.doneOf', { done: finished, total: lessons.length })}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
