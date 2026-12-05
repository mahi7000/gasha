import { useState } from 'react'
import { Bookmark, BookmarkCheck, CircleCheck, CircleX, Scale } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { RadioGroup } from '@/components/ui/RadioGroup'
import { Skeleton } from '@/components/ui/Skeleton'
import { Stepper } from '@/components/ui/Stepper'
import { findLesson, isCategoryId, lessonsIn } from '@/features/education/catalog'
import {
  useCompleteLesson,
  useLessonContent,
  useProgress,
  useToggleBookmark,
} from '@/features/education/hooks'
import { cn } from '@/utils/cn'

type Phase = 'cards' | 'quiz' | 'summary'

/**
 * A lesson in three parts: short text cards, a 3-question quiz with a reason after each
 * answer, and a "what to do" summary. Progress is saved when it is finished (FR-EDU-02/03).
 * Optional audio (FR-EDU-02) will play here when narration files exist.
 */
export default function Lesson() {
  const { category, lesson: lessonId } = useParams()
  const { t } = useTranslation()
  const content = useLessonContent()
  const progress = useProgress()
  const complete = useCompleteLesson()
  const bookmark = useToggleBookmark()

  const [phase, setPhase] = useState<Phase>('cards')
  const [card, setCard] = useState(0)
  const [question, setQuestion] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)

  const meta = lessonId ? findLesson(lessonId) : undefined
  if (!isCategoryId(category) || !meta || meta.category !== category)
    return <Navigate to="/learn" replace />
  if (content.isError) return <ErrorState onRetry={() => void content.refetch()} />
  if (!content.data) return <Skeleton className="mx-auto h-72 max-w-prose rounded-card" />

  const text = content.data[meta.id as keyof typeof content.data]
  const saved = progress.data?.bookmarks.includes(meta.id) ?? false
  const done = progress.data?.completed.includes(meta.id) ?? false
  const siblings = lessonsIn(category)
  const next = siblings[siblings.findIndex((item) => item.id === meta.id) + 1]
  const q = text.quiz[question]
  const right = meta.answers[question]

  const check = () => {
    if (choice === null) return
    setChecked(true)
    if (choice === right) setScore(score + 1)
  }
  const advance = () => {
    if (question + 1 < text.quiz.length) {
      setQuestion(question + 1)
      setChoice(null)
      setChecked(false)
    } else {
      setPhase('summary')
      // Saved when the quiz ends, so leaving the summary screen does not lose it.
      complete.mutate({ lessonId: meta.id, score })
    }
  }

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-5">
      <div className="flex items-start gap-3">
        <h2 className="min-w-0 flex-1 text-h1">{text.title}</h2>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? t('learn.unsave') : t('learn.save')}
          onClick={() => bookmark.mutate({ lessonId: meta.id, bookmarked: !saved })}
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-btn text-magenta-strong hover:bg-peach"
        >
          <Icon icon={saved ? BookmarkCheck : Bookmark} size="button" />
        </button>
      </div>

      {meta.reviewed ? null : (
        <Card role="note" tone="peach" className="flex items-start gap-3">
          <Icon icon={Scale} size="inline" className="mt-1 shrink-0" />
          <p className="text-small">{t('learn.unreviewed')}</p>
        </Card>
      )}

      {phase === 'cards' ? (
        <>
          <Stepper current={card + 1} total={text.cards.length} />
          {/* One short card at a time; about 65 characters wide keeps it easy to read. */}
          <Card className="min-h-40">
            <p className="text-body">{text.cards[card]}</p>
          </Card>
          <div className="flex justify-between gap-3">
            <Button variant="secondary" disabled={card === 0} onClick={() => setCard(card - 1)}>
              {t('common.back')}
            </Button>
            {card + 1 < text.cards.length ? (
              <Button onClick={() => setCard(card + 1)}>{t('common.next')}</Button>
            ) : (
              <Button onClick={() => setPhase('quiz')}>{t('learn.startQuiz')}</Button>
            )}
          </div>
        </>
      ) : null}

      {phase === 'quiz' && q ? (
        <>
          <Stepper current={question + 1} total={text.quiz.length} />
          <Card className="flex flex-col gap-4">
            <RadioGroup
              legend={q.question}
              name={`quiz-${question}`}
              value={choice === null ? undefined : String(choice)}
              onChange={(value) => !checked && setChoice(Number(value))}
              options={q.options.map((label, index) => ({ value: String(index), label }))}
            />
            {checked ? (
              <p role="status" className="flex items-start gap-2 text-body">
                <Icon
                  icon={choice === right ? CircleCheck : CircleX}
                  size="inline"
                  className={cn('mt-1 shrink-0', choice === right ? 'text-success' : 'text-danger')}
                />
                <span>
                  <strong>{choice === right ? t('learn.correct') : t('learn.wrong')}</strong>{' '}
                  {q.why}
                </span>
              </p>
            ) : null}
          </Card>
          <div className="flex justify-end">
            {checked ? (
              <Button onClick={advance}>
                {question + 1 < text.quiz.length ? t('common.next') : t('learn.finish')}
              </Button>
            ) : (
              <Button disabled={choice === null} onClick={check}>
                {t('learn.check')}
              </Button>
            )}
          </div>
        </>
      ) : null}

      {phase === 'summary' ? (
        <>
          <Card className="flex flex-col gap-3">
            <p className="tabular text-h2 font-semibold">
              {t('learn.score', { score, total: text.quiz.length })}
            </p>
            <h3 className="text-label text-plum-muted">{t('learn.todoTitle')}</h3>
            <ul className="flex list-disc flex-col gap-2 ps-5 text-body">
              {text.todo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <p role="status" className="flex items-center gap-2 text-body text-plum-muted">
            <Icon icon={CircleCheck} size="inline" className="text-success" />
            {done || complete.isSuccess ? t('learn.saved2') : t('learn.saving')}
          </p>
          <div className="flex flex-col gap-3">
            {next ? (
              <Link
                to={`/learn/${category}/${next.id}`}
                className={buttonClasses({ fullWidth: true })}
              >
                {t('learn.nextLesson')}
              </Link>
            ) : null}
            <Link
              to={`/learn/${category}`}
              className={buttonClasses({ variant: 'secondary', fullWidth: true })}
            >
              {t('learn.backToCategory')}
            </Link>
          </div>
        </>
      ) : null}
    </div>
  )
}
