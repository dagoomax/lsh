import { useEffect, useState } from 'react'

// The clips browser is its own server-rendered page (src/motion-clips.html),
// not an in-app view — link to it with a plain <a>.
export const MOTION_CLIPS_URL = '/motion-clips'

// true once the server says some camera records motion clips (config.motionClips)
export function useMotionClips() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    fetch('/api/motion-clips', { credentials: 'include' }).then((r) => r.json())
      .then((j) => setOn(!!j?.data?.length)).catch(() => {})
  }, [])
  return on
}
