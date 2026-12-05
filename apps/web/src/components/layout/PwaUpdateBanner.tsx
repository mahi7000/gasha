import { useRegisterSW } from 'virtual:pwa-register/react'
import { UpdateBanner } from '@/components/ui/UpdateBanner'

/** Offers a refresh when a new version has been downloaded (guide 6.11). Never reloads on its own. */
export function PwaUpdateBanner() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()
  return (
    <UpdateBanner
      visible={needRefresh}
      onUpdate={() => void updateServiceWorker(true)}
      onDismiss={() => setNeedRefresh(false)}
    />
  )
}
