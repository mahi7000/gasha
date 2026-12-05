import { useId, useState } from 'react'
import { BadgeCheck, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { ScoreRing } from '@/components/safety/ScoreRing'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Icon } from '@/components/ui/Icon'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton'
import { Toggle } from '@/components/ui/Toggle'
import { GuideImage } from '@/features/protection/components/GuideImage'
import { PlatformChips } from '@/features/protection/components/PlatformChips'
import {
  PLATFORM_NAMES,
  guideImageUrl,
  isPlatformId,
  itemId,
  itemsFor,
  TOPICS,
} from '@/features/protection/catalog'
import type { PlatformId, TopicId } from '@/features/protection/catalog'
import { useCheckup, useCheckupSteps, useToggleCheckupItem } from '@/features/protection/hooks'
import { cn } from '@/utils/cn'

interface ItemCardProps {
  platform: PlatformId
  topic: TopicId
  steps: readonly string[]
  done: boolean
  open: boolean
  onToggleOpen: () => void
  onDone: (done: boolean) => void
}

function ItemCard({ platform, topic, steps, done, open, onToggleOpen, onDone }: ItemCardProps) {
  const { t } = useTranslation()
  const panelId = useId()
  return (
    <div className="rounded-card border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggleOpen}
        className="flex min-h-16 w-full items-center gap-3 rounded-card px-5 py-3 text-start transition-colors duration-150 hover:bg-peach"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-body font-semibold">
            {t(`protection.topics.${topic}.title`)}
          </span>
          {done ? (
            <Badge tone="success" className="mt-1">
              {t('protection.checkup.statusDone')}
            </Badge>
          ) : null}
        </span>
        <Icon
          icon={ChevronDown}
          size="button"
          className={cn('text-plum-muted transition-transform duration-150', open && 'rotate-180')}
        />
      </button>

      {open ? (
        <div id={panelId} className="border-t border-line px-5 pb-4 pt-4">
          <p className="text-body">{t(`protection.topics.${topic}.why`)}</p>
          <h3 className="mb-2 mt-5 text-label text-plum-muted">
            {t('protection.checkup.stepsTitle')}
          </h3>
          <ol className="flex flex-col gap-4">
            {steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="tabular mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-magenta-soft text-label text-magenta-strong">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-body">{step}</p>
                  <GuideImage
                    src={guideImageUrl(platform, topic, index + 1)}
                    alt={t('protection.checkup.imageAlt', { step: index + 1 })}
                  />
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-small text-plum-muted">{t('protection.checkup.menuNote')}</p>
          <div className="mt-3 border-t border-line pt-2">
            <Toggle checked={done} onChange={onDone}>
              {t('protection.checkup.markDone')}
            </Toggle>
          </div>
        </div>
      ) : null}
    </div>
  )
}

/** The Security Checkup (FR-PROT-01/02): a checklist per platform, each with steps and a Done switch. */
export default function Checkup() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const checkup = useCheckup()
  const steps = useCheckupSteps()
  const toggle = useToggleCheckupItem()

  const requestedPlatform = params.get('platform')
  const platform: PlatformId = isPlatformId(requestedPlatform) ? requestedPlatform : 'facebook'
  const requestedItem = params.get('item')
  const [openTopic, setOpenTopic] = useState<TopicId | null>(
    (TOPICS as readonly string[]).includes(requestedItem ?? '') ? (requestedItem as TopicId) : null,
  )

  const done = new Set(checkup.data?.done ?? [])
  const topics = itemsFor(platform)
  const doneOnPlatform = topics.filter((topic) => done.has(itemId(platform, topic))).length

  const choosePlatform = (next: PlatformId) => {
    setOpenTopic(null)
    setParams({ platform: next }, { replace: true })
  }

  if (checkup.isError || steps.isError) {
    return <ErrorState onRetry={() => void Promise.all([checkup.refetch(), steps.refetch()])} />
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      {checkup.data ? (
        <Card className="flex items-center gap-5">
          <ScoreRing value={checkup.data.score} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-body">{t('protection.checkup.intro')}</p>
            <p className="mt-2 text-small text-plum-muted">
              {t('protection.progress', {
                done: checkup.data.done.length,
                total: checkup.data.total,
              })}
            </p>
            <ProgressBar
              value={checkup.data.done.length}
              max={checkup.data.total}
              label={t('home.score.title')}
              className="mt-2"
            />
          </div>
        </Card>
      ) : (
        <Skeleton className="h-36 w-full rounded-card" />
      )}

      <PlatformChips
        label={t('protection.checkup.platforms')}
        value={platform}
        onChange={choosePlatform}
        suffix={(p) =>
          checkup.data
            ? `${itemsFor(p).filter((topic) => done.has(itemId(p, topic))).length}/${itemsFor(p).length}`
            : ''
        }
      />

      {checkup.data && steps.data ? (
        <>
          {doneOnPlatform === topics.length ? (
            <p role="status" className="flex items-center gap-2 text-body text-plum">
              <Icon icon={BadgeCheck} size="inline" className="text-success" />
              {t('protection.checkup.allDone', { platform: PLATFORM_NAMES[platform] })}
            </p>
          ) : null}
          <ul className="flex flex-col gap-3">
            {topics.map((topic) => {
              const id = itemId(platform, topic)
              return (
                <li key={id}>
                  <ItemCard
                    platform={platform}
                    topic={topic}
                    steps={steps.data[id]}
                    done={done.has(id)}
                    open={openTopic === topic}
                    onToggleOpen={() => setOpenTopic(openTopic === topic ? null : topic)}
                    onDone={(value) => toggle.mutate({ itemId: id, done: value })}
                  />
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <SkeletonGroup className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-16 w-full rounded-card" />
        </SkeletonGroup>
      )}
    </div>
  )
}
