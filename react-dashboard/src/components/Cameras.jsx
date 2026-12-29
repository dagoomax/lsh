import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io } from 'socket.io-client'
import { CameraIcon, ChevronIcon, PlusIcon, MinusIcon, ExpandIcon, CollapseIcon } from './Icons'
import { gt } from '../i18n'

// Full-parity port of the classic dashboard's camera grid + modal
// (public/app.js) into the React/Aurora dashboard: MJPEG/snapshot/WebRTC
// preview, PTZ pad, two-way audio (WHEP), and the live motion/sound event
// log. Self-contained — only touches DeviceList.jsx via a single <Cameras/>
// insertion in the "All" category view, matching where the classic
// dashboard's cameras-section sits (after Energy, before the device grid).

const LOG_LABELS = {
  motion:              '🟡 Motion detected',
  sound:               '🔊 Sound detected',
  snapshot:            '📸 Snapshot updated',
  'capture-triggered': '▶ Capture triggered',
  recording:           '🔴 HKSV recording',
}
// object-detection.js pushes 'object' events for every COCO-SSD class it
// sees (detail: "<class> (<score>%)"). "Pet detected" vs "Object detected"
// wording is still binary (cat/dog/bird/horse vs everything else), but the
// icon itself is now per-class via CLASS_ICONS rather than a single 🎯
// catch-all, so a person, a car and a package read differently at a glance.
const PET_CLASSES = new Set(['cat', 'dog', 'bird', 'horse'])
// Full 80-class COCO-SSD vocabulary (the model @tensorflow-models/coco-ssd
// ships with) — keyed by the exact class string object-detection.js emits.
const CLASS_ICONS = {
  person: '🧍', bicycle: '🚲', car: '🚗', motorcycle: '🏍️', airplane: '✈️', bus: '🚌', train: '🚆', truck: '🚚', boat: '⛵',
  'traffic light': '🚦', 'fire hydrant': '🚒', 'stop sign': '🛑', 'parking meter': '🅿️', bench: '🪑',
  bird: '🐦', cat: '🐱', dog: '🐶', horse: '🐴', sheep: '🐑', cow: '🐄', elephant: '🐘', bear: '🐻', zebra: '🦓', giraffe: '🦒',
  backpack: '🎒', umbrella: '☂️', handbag: '👜', tie: '👔', suitcase: '🧳',
  frisbee: '🥏', skis: '🎿', snowboard: '🏂', 'sports ball': '⚽', kite: '🪁', 'baseball bat': '🏏', 'baseball glove': '🧤',
  skateboard: '🛹', surfboard: '🏄', 'tennis racket': '🎾',
  bottle: '🍾', 'wine glass': '🍷', cup: '☕', fork: '🍴', knife: '🔪', spoon: '🥄', bowl: '🥣',
  banana: '🍌', apple: '🍎', sandwich: '🥪', orange: '🍊', broccoli: '🥦', carrot: '🥕', 'hot dog': '🌭', pizza: '🍕', donut: '🍩', cake: '🍰',
  chair: '🪑', couch: '🛋️', 'potted plant': '🪴', bed: '🛏️', 'dining table': '🍽️', toilet: '🚽',
  tv: '📺', laptop: '💻', mouse: '🖱️', remote: '🎛️', keyboard: '⌨️', 'cell phone': '📱',
  microwave: '🍲', oven: '🔥', toaster: '🍞', sink: '🚰', refrigerator: '🧊',
  book: '📖', clock: '🕐', vase: '🏺', scissors: '✂️', 'teddy bear': '🧸', 'hair drier': '💨', toothbrush: '🪥',
}
function classIcon(cls) {
  return CLASS_ICONS[cls] || (PET_CLASSES.has(cls) ? '🐾' : '🎯')
}
function logLabel(entry) {
  if (entry.type === 'object') {
    const cls = (entry.detail || '').split(' ')[0]
    return `${classIcon(cls)} ${PET_CLASSES.has(cls) ? 'Pet detected' : 'Object detected'}`
  }
  return LOG_LABELS[entry.type] || entry.type
}

function fmtLogTime(ts) {
  const d = new Date(ts)
  const pad = n => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// The video/img element renders at object-fit:contain inside its container,
// so it's letterboxed whenever its aspect ratio doesn't match the
// container's — bounding boxes (in source-frame pixel coords) need mapping
// through that same letterbox rect, not just naively scaled to the full
// container, or they'd drift off the actual picture.
function computeContainRect(containerW, containerH, mediaW, mediaH) {
  if (!mediaW || !mediaH || !containerW || !containerH) return null
  const containerRatio = containerW / containerH
  const mediaRatio = mediaW / mediaH
  let width, height
  if (mediaRatio > containerRatio) {
    width = containerW
    height = containerW / mediaRatio
  } else {
    height = containerH
    width = containerH * mediaRatio
  }
  return { left: (containerW - width) / 2, top: (containerH - height) / 2, width, height }
}

// Object-detection boxes overlaid on the live view — position:absolute
// layer scaled through computeContainRect. Purely presentational; boxes
// come from object-detection.js's periodic poll (see detection-boxes.js),
// so they update roughly every pollInterval seconds, not frame-by-frame.
function DetectionBoxesOverlay({ containerRef, boxes }) {
  const [mediaRect, setMediaRect] = useState(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const recompute = () => {
      setMediaRect(computeContainRect(el.clientWidth, el.clientHeight, boxes?.imgWidth, boxes?.imgHeight))
    }
    recompute()
    const ro = new ResizeObserver(recompute)
    ro.observe(el)
    return () => ro.disconnect()
  }, [containerRef, boxes?.imgWidth, boxes?.imgHeight])

  if (!mediaRect || !boxes?.items?.length) return null
  const scaleX = mediaRect.width / boxes.imgWidth
  const scaleY = mediaRect.height / boxes.imgHeight

  return (
    <>
      {boxes.items.map((b, i) => {
        const [bx, by, bw, bh] = b.bbox
        const isPet = PET_CLASSES.has(b.class)
        const color = isPet ? '#ffb020' : '#ff3b3b'
        return (
          <div key={i} style={{
            position: 'absolute', pointerEvents: 'none',
            left: mediaRect.left + bx * scaleX, top: mediaRect.top + by * scaleY,
            width: bw * scaleX, height: bh * scaleY,
            border: `2px solid ${color}`, borderRadius: 4,
            boxShadow: '0 0 0 1px rgba(0,0,0,0.45)',
          }}>
            <span style={{
              position: 'absolute', left: -2, top: -18, whiteSpace: 'nowrap',
              fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 4,
              background: color, color: '#14161c',
            }}>
              {classIcon(b.class)} {b.class} {Math.round(b.score * 100)}%
            </span>
          </div>
        )
      })}
    </>
  )
}

// ── WebRTC (WHEP via server proxy) — identical contract to the classic
// dashboard's _startWebRTC: offer/answer through POST /api/webrtc/offer,
// optional sendrecv mic transceiver for two-way audio (muted by default,
// the Talk button just flips track.enabled — no renegotiation needed). ──
async function startWebRTC(videoEl, whepUrl, twoWay) {
  const pc = new RTCPeerConnection({
    iceServers:   [{ urls: 'stun:stun.l.google.com:19302' }],
    bundlePolicy: 'max-bundle',
  })

  pc.ontrack = e => {
    if (e.streams && e.streams[0]) videoEl.srcObject = e.streams[0]
  }

  pc.addTransceiver('video', { direction: 'recvonly' })

  let micTrack = null
  if (twoWay) {
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      micTrack = micStream.getAudioTracks()[0]
      micTrack.enabled = false
      pc.addTransceiver(micTrack, { direction: 'sendrecv' })
    } catch (err) {
      console.warn('[WebRTC] Mic access failed, falling back to receive-only audio:', err.message)
    }
  }
  if (!micTrack) {
    pc.addTransceiver('audio', { direction: 'recvonly' })
  }

  const offer = await pc.createOffer()
  await pc.setLocalDescription(offer)

  await new Promise(resolve => {
    if (pc.iceGatheringState === 'complete') { resolve(); return }
    const done = () => {
      if (pc.iceGatheringState === 'complete') {
        pc.removeEventListener('icegatheringstatechange', done)
        resolve()
      }
    }
    pc.addEventListener('icegatheringstatechange', done)
    setTimeout(resolve, 3000)
  })

  const resp = await fetch('/api/webrtc/offer', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ url: whepUrl, sdp: pc.localDescription.sdp }),
  })

  if (!resp.ok) {
    const body = await resp.json().catch(() => ({}))
    throw new Error(body.error || `HTTP ${resp.status}`)
  }

  const { sdp, error } = await resp.json()
  if (error) throw new Error(error)

  await pc.setRemoteDescription({ type: 'answer', sdp })
  return { pc, micTrack }
}

// ── Grid card ────────────────────────────────────────────────────────────
const FullIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
)
const ExitFullIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
  </svg>
)

// Browser full screen where there is one (Chrome, Safari on macOS / iPad —
// webkit-prefixed there); null otherwise (iPhone, the macOS app's
// WKWebView), where the camera fills the window instead.
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null
function requestFs(el) {
  const fn = el.requestFullscreen || el.webkitRequestFullscreen
  if (!fn) return null
  try { return Promise.resolve(fn.call(el)) } catch (err) { return Promise.reject(err) }
}
function exitFs() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen
  if (fn && fsElement()) { try { return Promise.resolve(fn.call(document)).catch(() => {}) } catch { /* already out */ } }
  return Promise.resolve()
}

const fsBtnStyle = {
  position: 'absolute', top: 10, right: 10, zIndex: 3, width: 34, height: 34, borderRadius: 10,
  display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
  border: 'none', color: '#fff', background: 'rgba(10,14,20,0.6)',
  backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
}

function CameraCard({ cam, onOpen }) {
  const hasMjpeg    = !!(cam.mjpegUrl    && cam.mjpegUrl.trim())
  const hasSnapshot = !!(cam.snapshotUrl && cam.snapshotUrl.trim())
  const hasWebrtc   = !!(cam.webrtcUrl   && cam.webrtcUrl.trim())
  const [src, setSrc] = useState(() => hasMjpeg ? cam.mjpegUrl : (hasSnapshot ? cam.snapshotUrl : ''))
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    if (hasMjpeg || !hasSnapshot) return
    const iv = setInterval(() => setSrc(`${cam.snapshotUrl}?_=${Date.now()}`), 10000)
    return () => clearInterval(iv)
  }, [cam.snapshotUrl, hasMjpeg, hasSnapshot])

  useEffect(() => { setImgError(false) }, [src])

  const badge = hasMjpeg ? 'LIVE' : (hasWebrtc ? 'WebRTC' : null)

  return (
    <div className="device-tile" onClick={() => onOpen(cam)} data-cat="Media"
      style={{ padding:0, overflow:'hidden', cursor:'pointer', minHeight:0, display:'flex', flexDirection:'column' }}>
      <div style={{ position:'relative', aspectRatio:'16/9', background:'#05060a', display:'flex', alignItems:'center', justifyContent:'center' }}>
        {src && !imgError ? (
          <img src={src} alt={cam.name} loading="lazy" onError={() => setImgError(true)}
            style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }} />
        ) : (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, color:'var(--text3)' }}>
            <CameraIcon size={26} color="var(--text3)" />
            <span style={{ fontSize:10 }}>{gt(imgError ? 'cam_unreachable' : 'cam_no_snapshot', imgError ? 'Unreachable' : 'No snapshot')}</span>
          </div>
        )}
        {badge && (
          <span style={{
            position:'absolute', top:6, left:6, fontSize:9, fontWeight:800, letterSpacing:'0.04em',
            padding:'2px 6px', borderRadius:5, color:'#fff',
            background: badge === 'LIVE' ? 'rgba(220,38,38,0.85)' : 'color-mix(in srgb, var(--accent) 80%, transparent)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
          }}>{badge}</span>
        )}
        {/* Homey-style name overlay with a bottom scrim */}
        <div style={{
          position:'absolute', left:0, right:0, bottom:0, padding:'20px 12px 9px',
          background:'linear-gradient(to top, rgba(3,5,10,0.85) 0%, transparent 100%)',
          fontSize:13, fontWeight:700, color:'#fff',
          whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
          textShadow:'0 1px 3px rgba(0,0,0,0.6)', pointerEvents:'none',
          ...(cam.ptzUrl ? { paddingRight: cam.ptzZoom === false ? 80 : 110 } : {}),
        }}>{cam.name}</div>
        <PtzPad ptzUrl={cam.ptzUrl} zoom={cam.ptzZoom !== false} compact />
        <button type="button" className="cam-fs-btn" title={gt('cam_fullscreen', 'Full screen')} aria-label={gt('cam_fullscreen', 'Full screen')}
          onClick={(e) => { e.stopPropagation(); onOpen(cam, { full: true }) }}
          style={{ ...fsBtnStyle, top: 6, right: 6, width: 30, height: 30, borderRadius: 9 }}>
          <FullIcon size={14} />
        </button>
      </div>
    </div>
  )
}

// ── Recordings (src/camera-recorder.js): day chips, clip thumbnails, inline player ──
function CameraRecordings({ slug }) {
  const [days, setDays] = useState([])
  const [day, setDay] = useState('')
  const [clips, setClips] = useState([])
  const [playing, setPlaying] = useState(null)
  const [msg, setMsg] = useState('')
  const base = `/api/recordings/${encodeURIComponent(slug)}`
  const loadDays = useCallback(() => fetch(base, { credentials: 'include' }).then(r => r.json())
    .then(j => { const d = j.data || []; setDays(d); setDay(cur => (cur && d.includes(cur) ? cur : d[0] || '')) }).catch(() => {}), [base])
  const loadClips = useCallback(() => { if (day) fetch(`${base}/${day}`, { credentials: 'include' }).then(r => r.json()).then(j => setClips(j.data || [])).catch(() => {}) }, [base, day])
  useEffect(() => { loadDays(); const t = setInterval(loadDays, 15000); return () => clearInterval(t) }, [loadDays])
  useEffect(() => { loadClips(); const t = setInterval(loadClips, 15000); return () => clearInterval(t) }, [loadClips])

  const post = async (url, opts) => {
    setMsg('')
    const r = await fetch(url, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts }).catch(() => null)
    const j = await r?.json().catch(() => ({}))
    if (!r?.ok || j?.success === false) { setMsg(j?.error || gt('cam_rec_failed', 'That didn’t work')); return false }
    return true
  }
  const recordNow = async () => { if (await post(`${base}/record`, { method: 'POST', body: JSON.stringify({ seconds: 30 }) })) { setMsg(gt('cam_rec_started', 'Recording 30 s…')); setTimeout(() => { loadDays(); loadClips() }, 1500) } }
  const remove = async (c) => { if (await post(`${base}/${c.day}/${c.id}`, { method: 'DELETE' })) { setPlaying(null); loadClips(); loadDays() } }
  const hhmm = (c) => `${c.id.slice(0, 2)}:${c.id.slice(2, 4)}`
  const dur = (c) => c.recording ? '●' : c.seconds != null ? (c.seconds >= 60 ? `${Math.floor(c.seconds / 60)}:${String(c.seconds % 60).padStart(2, '0')}` : `${c.seconds} s`) : ''
  const label = { fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }
  const chip = (on) => ({ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 9, cursor: 'pointer', border: '1px solid var(--border)', background: on ? 'var(--accent)' : 'var(--white-05)', color: on ? '#fff' : 'var(--text2)' })

  return (
    <div style={{ margin: '10px 18px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={label}>{gt('cam_recordings', 'Recordings')}</span>
        {days.slice(0, 7).map(d => <button key={d} onClick={() => { setDay(d); setPlaying(null) }} style={chip(d === day)}>{d.slice(5).split('-').reverse().join('.')}</button>)}
        <button onClick={recordNow} style={{ ...chip(false), marginLeft: 'auto' }}>⏺ {gt('cam_rec_now', 'Record 30 s')}</button>
      </div>
      {msg && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{msg}</div>}
      {playing && (
        <div style={{ marginTop: 8 }}>
          <video key={playing.video} src={playing.video} controls autoPlay playsInline style={{ width: '100%', maxHeight: 360, borderRadius: 10, background: '#000', display: 'block' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: 11, color: 'var(--text3)' }}>
            <span>{playing.day} {hhmm(playing)} · {dur(playing)}{playing.trigger ? ` · ${gt(`cam_rec_${playing.trigger}`, playing.trigger)}` : ''}</span>
            <a href={playing.video} download={`${slug}-${playing.day}-${playing.id}.mp4`} style={{ marginLeft: 'auto', color: 'var(--accent)' }}>{gt('cam_rec_download', 'Download')}</a>
            <button onClick={() => remove(playing)} style={chip(false)}>{gt('cam_rec_delete', 'Delete')}</button>
          </div>
        </div>
      )}
      {!days.length ? (
        <span style={{ fontSize: 11, color: 'var(--text3)', display: 'block', padding: '8px 0' }}>{gt('cam_rec_none', 'No recordings yet — a clip starts when motion is detected')}</span>
      ) : (
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '6px 0 2px' }}>
          {clips.map(c => (
            <button key={c.id} onClick={() => !c.recording && setPlaying(c)} disabled={c.recording}
              style={{ flexShrink: 0, width: 112, textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: c.recording ? 'default' : 'pointer', opacity: playing?.id === c.id ? 0.55 : 1 }}>
              <div style={{ width: 112, height: 63, borderRadius: 8, border: '1px solid var(--border)', background: '#05060a', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {c.thumb ? <img src={c.thumb} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  : <span style={{ fontSize: 10, color: c.recording ? '#ef4444' : 'var(--text3)' }}>{c.recording ? `● ${gt('cam_rec_live', 'Recording…')}` : '▶'}</span>}
              </div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{hhmm(c)} · {dur(c)}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Waypoints (src/ptz-waypoints.js): saved views a pan/tilt camera goes back to ──
// One state per camera window, shared by the strip under the picture and the
// buttons on it.
function useWaypoints(slug) {
  const [list, setList] = useState([])
  const [moving, setMoving] = useState(null)   // id being gone to
  const [naming, setNaming] = useState(null)   // '' while typing a new name
  const [armed, setArmed] = useState(null)     // id whose ✕ was pressed once
  const [msg, setMsg] = useState('')
  const base = slug ? `/api/camera/waypoints/${encodeURIComponent(slug)}` : null
  const load = useCallback(() => { if (base) fetch(base, { credentials: 'include' }).then(r => r.json()).then(j => { if (j.success) setList(j.data.waypoints || []) }).catch(() => {}) }, [base])
  useEffect(() => { setList([]); setMsg(''); setNaming(null); load() }, [load])

  const call = async (url, opts = {}) => {
    const r = await fetch(url, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts }).catch(() => null)
    const j = await r?.json().catch(() => ({}))
    return { ok: !!r?.ok && j?.success !== false, j: j || {} }
  }
  const save = async () => {
    setMsg(gt('cam_wp_saving', 'Saving this view…'))
    const { ok, j } = await call(base, { method: 'POST', body: JSON.stringify({ name: naming }) })
    setNaming(null); setMsg(ok ? '' : (j.error || gt('cam_rec_failed', 'That didn’t work'))); load()
  }
  const go = async (w) => {
    if (moving) return
    setMoving(w.id); setMsg(gt('cam_wp_going', 'Going to {name}… (up to a minute)').replace('{name}', w.name))
    const { ok, j } = await call(`${base}/${w.id}/goto`, { method: 'POST' })
    setMoving(null)
    setMsg(ok ? gt('cam_wp_arrived', 'At {name}').replace('{name}', w.name) : (j.error || gt('cam_rec_failed', 'That didn’t work')))
  }
  const remove = async (w) => {
    if (armed !== w.id) { setArmed(w.id); setTimeout(() => setArmed(a => (a === w.id ? null : a)), 3000); return }
    setArmed(null); await call(`${base}/${w.id}`, { method: 'DELETE' }); load()
  }
  const img = (w) => `${base}/${w.id}.jpg`
  return { slug, list, moving, naming, setNaming, armed, msg, save, go, remove, img }
}

// name field for a new waypoint; keys stay out of the window's shortcuts (Esc, F)
function WaypointNameInput({ wp, large }) {
  return (
    <input autoFocus value={wp.naming} onChange={e => wp.setNaming(e.target.value)} placeholder={gt('cam_wp_name', 'Name, e.g. Door')} maxLength={60}
      onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter') wp.save(); if (e.key === 'Escape') wp.setNaming(null) }}
      onClick={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}
      style={{ fontSize: large ? 16 : 12, padding: large ? '8px 12px' : '3px 8px', borderRadius: large ? 12 : 8, border: '1px solid var(--border)', background: large ? 'rgba(10,14,20,0.75)' : 'var(--white-05)', color: large ? '#fff' : 'var(--text)', width: large ? 220 : 150 }} />
  )
}

function CameraWaypoints({ wp }) {
  const label = { fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }
  const chip = { fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 9, cursor: 'pointer', border: '1px solid var(--border)', background: 'var(--white-05)', color: 'var(--text2)' }
  const { list, moving, naming, armed, msg } = wp

  return (
    <div style={{ margin: '10px 18px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={label}>{gt('cam_waypoints', 'Waypoints')}</span>
        {naming === null ? (
          <button onClick={() => wp.setNaming('')} style={{ ...chip, marginLeft: 'auto' }}>📍 {gt('cam_wp_save', 'Save this view')}</button>
        ) : (
          <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <WaypointNameInput wp={wp} />
            <button onClick={wp.save} style={{ ...chip, background: 'var(--accent)', color: '#fff' }}>{gt('save', 'Save')}</button>
            <button onClick={() => wp.setNaming(null)} style={chip}>✕</button>
          </span>
        )}
      </div>
      {msg && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{msg}</div>}
      {!list.length ? (
        <span style={{ fontSize: 11, color: 'var(--text3)', display: 'block', padding: '8px 0' }}>{gt('cam_wp_none', 'No waypoints yet — aim the camera and save the view; the camera finds its way back by the picture')}</span>
      ) : (
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '6px 0 2px' }}>
          {list.map(w => (
            <div key={w.id} style={{ position: 'relative', flexShrink: 0, width: 112 }}>
              <button onClick={() => wp.go(w)} disabled={!!moving} title={gt('cam_wp_goto', 'Go to this view')}
                style={{ display: 'block', width: 112, textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: moving ? 'default' : 'pointer', opacity: moving && moving !== w.id ? 0.5 : 1 }}>
                <div style={{ position: 'relative', width: 112, height: 63, borderRadius: 8, border: `1px solid ${moving === w.id ? 'var(--accent)' : 'var(--border)'}`, background: '#05060a', overflow: 'hidden' }}>
                  <img src={wp.img(w)} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  {moving === w.id && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)', color: '#fff', fontSize: 16 }}>⌖</span>}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text2)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.name}</div>
              </button>
              <button onClick={() => wp.remove(w)} title={gt('cam_rec_delete', 'Delete')} aria-label={gt('cam_rec_delete', 'Delete')}
                style={{ position: 'absolute', top: 3, right: 3, width: 20, height: 20, borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 10, lineHeight: '20px', padding: 0,
                  color: '#fff', background: armed === w.id ? '#dc2626' : 'rgba(10,14,20,0.6)' }}>{armed === w.id ? '?' : '✕'}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// The waypoints as buttons on the picture (bottom centre, between the talk
// button and the PTZ pad); larger in full screen, with "save this view" there too.
function WaypointsOnPicture({ wp, large }) {
  // narrow screens: the row goes under the camera name, clear of the PTZ pad
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 760)
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 760)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  if (!wp.list.length && !large) return null
  const stop = e => e.stopPropagation()
  const pill = (on) => ({
    flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: large ? 10 : 6, cursor: wp.moving ? 'default' : 'pointer',
    padding: large ? '6px 14px 6px 6px' : '3px 9px 3px 3px', borderRadius: large ? 14 : 10,
    border: `1px solid ${on ? 'var(--accent)' : 'rgba(255,255,255,0.12)'}`,
    background: on ? 'color-mix(in srgb, var(--accent) 45%, rgba(10,14,20,0.7))' : 'rgba(10,14,20,0.62)',
    backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
    color: '#fff', fontSize: large ? 16 : 11, fontWeight: 700, whiteSpace: 'nowrap',
  })
  const tw = large ? 72 : 40, th = large ? 40 : 22
  return (
    <div onClick={stop} onDoubleClick={stop}
      style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', zIndex: 2, minWidth: 0, display: 'flex', alignItems: 'center', gap: 6,
        ...(narrow
          ? { top: large ? 'max(72px, calc(env(safe-area-inset-top) + 56px))' : 10, maxWidth: 'calc(100% - 24px)', flexDirection: 'column-reverse' }
          : { bottom: large ? 'max(28px, env(safe-area-inset-bottom))' : 12, maxWidth: large ? 'calc(100% - 480px)' : 'calc(100% - 320px)', flexDirection: 'column' }) }}>
      {wp.msg && <div style={{ fontSize: large ? 14 : 11, color: '#fff', padding: large ? '5px 12px' : '2px 8px', borderRadius: 8, background: 'rgba(10,14,20,0.6)', textShadow: '0 1px 2px rgba(0,0,0,0.6)', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wp.msg}</div>}
      <div style={{ display: 'flex', gap: large ? 10 : 6, overflowX: 'auto', maxWidth: '100%', scrollbarWidth: 'none' }}>
        {wp.list.map(w => (
          <button key={w.id} onClick={() => wp.go(w)} disabled={!!wp.moving} title={gt('cam_wp_goto', 'Go to this view')}
            style={{ ...pill(wp.moving === w.id), opacity: wp.moving && wp.moving !== w.id ? 0.55 : 1 }}>
            <span style={{ position: 'relative', width: tw, height: th, borderRadius: large ? 8 : 6, overflow: 'hidden', background: '#05060a', flexShrink: 0 }}>
              <img src={wp.img(w)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              {wp.moving === w.id && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.45)', fontSize: large ? 20 : 12 }}>⌖</span>}
            </span>
            {w.name}
          </button>
        ))}
        {large && (wp.naming === null
          ? <button onClick={() => wp.setNaming('')} title={gt('cam_wp_save', 'Save this view')} style={{ ...pill(false), padding: '6px 14px' }}>📍 {gt('cam_wp_save', 'Save this view')}</button>
          : <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
              <WaypointNameInput wp={wp} large />
              <button onClick={wp.save} style={{ ...pill(true), padding: '8px 14px' }}>{gt('save', 'Save')}</button>
              <button onClick={() => wp.setNaming(null)} style={{ ...pill(false), padding: '8px 12px' }}>✕</button>
            </span>)}
      </div>
    </div>
  )
}

// ── PTZ pad — continuous move: op fires on press, 'stop' fires on release ──
// Glass joystick disc (4 chevrons around a center hub) plus a separate
// zoom pill, mirroring the Ring/Nest-style camera control convention.
const PTZ_DIRS = [
  { op: 'up',    angle: 0,   pos: { top: 3, left: '50%' },    origin: 'translateX(-50%)' },
  { op: 'right', angle: 90,  pos: { top: '50%', right: 3 },   origin: 'translateY(-50%)' },
  { op: 'down',  angle: 180, pos: { bottom: 3, left: '50%' }, origin: 'translateX(-50%)' },
  { op: 'left',  angle: 270, pos: { top: '50%', left: 3 },    origin: 'translateY(-50%)' },
]
const PTZ_ZOOM = [
  { op: 'zoomin',  Icon: PlusIcon },
  { op: 'zoomout', Icon: MinusIcon },
]

// compact: the smaller pad on a dashboard camera tile (clicks don't open the camera)
function PtzPad({ ptzUrl, zoom = true, compact = false, large = false }) {
  const activeRef = useRef(false)
  const [pressed, setPressed] = useState(null)
  const send = useCallback(async (op) => {
    if (!ptzUrl) return
    try {
      await fetch(ptzUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op }),
      })
    } catch { /* transient — a stop is always sent on release */ }
  }, [ptzUrl])

  if (!ptzUrl) return null

  const press = op => e => { e.preventDefault(); activeRef.current = true; setPressed(op); send(op) }
  const release = () => { if (activeRef.current) { activeRef.current = false; setPressed(null); send('stop') } }

  return (
    <div onClick={e => e.stopPropagation()}
      style={{ position: 'absolute', zIndex: 2, display: 'flex', alignItems: 'flex-end', gap: 8,
        ...(large
          // full screen: half again as big, clear of the screen edge
          ? { right: 'max(28px, env(safe-area-inset-right))', bottom: 'max(28px, env(safe-area-inset-bottom))', transform: 'scale(1.6)', transformOrigin: 'bottom right' }
          : { right: compact ? 6 : 12, bottom: compact ? 6 : 12, ...(compact ? { transform: 'scale(0.72)', transformOrigin: 'bottom right' } : {}) }) }}>
      {zoom && <div style={{
        display: 'flex', flexDirection: 'column', borderRadius: 12, overflow: 'hidden',
        background: 'rgba(10,14,20,0.55)', border: '1px solid rgba(255,255,255,0.08)',
        backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      }}>
        {PTZ_ZOOM.map(({ op, Icon }) => (
          <button key={op}
            onPointerDown={press(op)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
            style={{
              width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', cursor: 'pointer', touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none',
              color: '#e9eef5', background: pressed === op ? 'color-mix(in srgb, var(--accent) 55%, transparent)' : 'transparent',
              transition: 'background 0.12s',
            }}>
            <Icon size={15} />
          </button>
        ))}
      </div>}

      <div style={{
        position: 'relative', width: 92, height: 92, borderRadius: '50%',
        background: 'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.07), rgba(10,14,20,0.6) 72%)',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      }}>
        <div style={{
          position: 'absolute', top: '50%', left: '50%', width: 10, height: 10, borderRadius: '50%',
          transform: 'translate(-50%,-50%)', background: 'rgba(255,255,255,0.16)',
        }} />
        {PTZ_DIRS.map(({ op, angle, pos, origin }) => (
          <button key={op}
            onPointerDown={press(op)} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
            style={{
              position: 'absolute', ...pos, width: 30, height: 30, borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none',
              cursor: 'pointer', touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none',
              color: '#e9eef5',
              background: pressed === op ? 'color-mix(in srgb, var(--accent) 60%, transparent)' : 'rgba(255,255,255,0.05)',
              boxShadow: 'none',
              transform: `${origin} scale(${pressed === op ? 0.9 : 1})`,
              transition: 'background 0.12s, box-shadow 0.12s, transform 0.1s',
            }}>
            <ChevronIcon size={14} style={{ transform: `rotate(${angle}deg)` }} />
          </button>
        ))}
      </div>
    </div>
  )
}

// ── SmartThings camera position presets ────────────────────────────────────
// Not live PTZ movement — SmartThings' cameraPreset capability only supports
// save/recall of named positions (no pan/tilt/zoom "move" command exists in
// this camera's capability set). "Save" captures wherever it's currently
// pointed; there's no API-level way to move it first.
function CameraPresets({ deviceId }) {
  const [open, setOpen] = useState(false)
  const [presets, setPresets] = useState([])
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    if (!deviceId) return
    fetch(`/api/smartthings-camera/${deviceId}/presets`)
      .then(r => r.json())
      .then(({ data }) => setPresets(data || []))
      .catch(() => {})
  }, [deviceId])

  useEffect(() => { if (open) load() }, [open, load])

  if (!deviceId) return null

  const create = async () => {
    const name = newName.trim()
    if (!name) return
    setBusy(true)
    try {
      await fetch(`/api/smartthings-camera/${deviceId}/presets`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      setNewName('')
      setTimeout(load, 2000) // SmartThings needs a moment to register the new preset
    } finally { setBusy(false) }
  }

  const execute = (id) => {
    fetch(`/api/smartthings-camera/${deviceId}/presets/${id}/execute`, { method: 'POST' }).catch(() => {})
  }

  const remove = async (id) => {
    setPresets(p => p.filter(x => x.id !== id))
    try { await fetch(`/api/smartthings-camera/${deviceId}/presets/${id}`, { method: 'DELETE' }) } catch { /* already optimistically removed */ }
  }

  return (
    <div style={{ position: 'absolute', left: 10, top: 10 }} onClick={e => e.stopPropagation()}>
      <button className="mini-btn" onClick={() => setOpen(o => !o)}
        style={{
          borderRadius: 9, padding: '6px 10px', fontSize: 12, fontWeight: 700, color: '#e9eef5',
          background: 'rgba(10,14,20,0.65)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
        }}>
        📍 {gt('cam_presets', 'Presets')}
      </button>
      {open && (
        <div style={{
          marginTop: 6, width: 200, background: 'rgba(10,14,20,0.9)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
          border: '1px solid var(--border)', borderRadius: 10, padding: 8, display: 'flex', flexDirection: 'column', gap: 6,
        }}>
          {presets.length === 0 && (
            <span style={{ fontSize: 11, color: 'var(--text3)' }}>{gt('cam_no_presets', 'No presets yet')}</span>
          )}
          {presets.map(p => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={() => execute(p.id)}
                style={{ flex: 1, textAlign: 'left', fontSize: 12, color: '#e9eef5', background: 'transparent', border: 'none', padding: '2px 0', cursor: 'pointer' }}>
                {p.name}
              </button>
              <button onClick={() => remove(p.id)}
                style={{ fontSize: 11, color: 'var(--text3)', background: 'transparent', border: 'none', cursor: 'pointer' }}>✕</button>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
            <input value={newName} onChange={e => setNewName(e.target.value)}
              placeholder={gt('cam_preset_name', 'Name')}
              style={{ flex: 1, minWidth: 0, fontSize: 11, padding: '4px 6px', borderRadius: 6, border: '1px solid var(--border)', background: 'rgba(255,255,255,0.06)', color: '#e9eef5' }} />
            <button className="mini-btn" disabled={busy || !newName.trim()} onClick={create}
              style={{ fontSize: 11, padding: '4px 8px', borderRadius: 6, flexShrink: 0 }}>
              {gt('save', 'Save')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Modal ────────────────────────────────────────────────────────────────
// ── SD-card recordings — Tuya cameras via tuya-ipc-terminal (src/routes/camera-sd.js) ──
// Opens on today. Wejście keeps ~6 days in a loop (~5 min segments); Solar keeps short motion clips.
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const hhmm = (s) => new Date(s * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

// Thumbnails: from the archived file, or grabbed from the camera one by one
// (the server answers 202 until it's made — keep asking every 10 s)
function SdThumb({ seg, sdUrl, active, onClick }) {
  const [attempt, setAttempt] = useState(0)
  const [waiting, setWaiting] = useState(false)
  const [loaded, setLoaded]   = useState(false)
  useEffect(() => {
    if (!waiting) return
    const t = setTimeout(() => { setWaiting(false); setAttempt(n => n + 1) }, seg.archived || seg.thumb ? 3000 : 10000)
    return () => clearTimeout(t)
  }, [waiting, seg])
  const src = `${sdUrl}/${seg.st}-${seg.ed}.jpg${attempt ? `?r=${attempt}` : ''}`
  return (
    <div onClick={onClick} style={{
      position: 'relative', aspectRatio: '16/9', borderRadius: 10, overflow: 'hidden', cursor: 'pointer',
      background: 'var(--white-05)',
      border: active ? '2px solid var(--accent)' : '1px solid var(--border)',
    }}>
      {!loaded && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CameraIcon size={20} color="var(--text3)" />
        </div>
      )}
      {!waiting && attempt < 40 && (
        <img key={src} src={src} alt="" loading="lazy" onLoad={() => setLoaded(true)} onError={() => setWaiting(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', visibility: loaded ? 'visible' : 'hidden' }} />
      )}
      <span style={{
        position: 'absolute', left: 4, bottom: 4, fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 6,
        color: '#fff', background: 'rgba(10,14,20,0.65)',
      }}>{hhmm(seg.st)}</span>
    </div>
  )
}

function SdRecordings({ sdUrl }) {
  const [open, setOpen]       = useState(false)
  const [date, setDate]       = useState(() => localDate(new Date()))
  const [segs, setSegs]       = useState(null)
  const [busy, setBusy]       = useState(false)
  const [error, setError]     = useState('')
  const [hour, setHour]       = useState(null)
  const [playing, setPlaying] = useState(null)

  const load = useCallback(async () => {
    setBusy(true); setError(''); setSegs(null); setHour(null); setPlaying(null)
    try {
      const j = await (await fetch(`${sdUrl}?date=${date}`, { credentials: 'same-origin' })).json()
      if (!j.success) throw new Error(j.error)
      setSegs(j.data)
      if (j.data.length) setHour(new Date(j.data[0].st * 1000).getHours())
    } catch (e) { setError(e.message) }
    setBusy(false)
  }, [sdUrl, date])

  const hours = useMemo(() => [...new Set((segs || []).map(s => new Date(s.st * 1000).getHours()))], [segs])
  const inHour = (segs || []).filter(s => new Date(s.st * 1000).getHours() === hour)
  const playNext = () => {
    const i = segs.findIndex(s => s.st === playing.st)
    if (segs[i + 1]) { setPlaying(segs[i + 1]); setHour(new Date(segs[i + 1].st * 1000).getHours()) }
  }

  const label = { fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }
  const chip = (active) => ({
    fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 10, cursor: 'pointer',
    border: '1px solid var(--border)', color: active ? '#fff' : 'var(--text2, #c9d1d9)',
    background: active ? 'color-mix(in srgb, var(--accent) 75%, transparent)' : 'var(--white-05)',
  })

  if (!open) {
    return (
      <div style={{ margin: '10px 18px 0' }}>
        <button className="mini-btn" style={chip(false)} onClick={() => setOpen(true)}>
          🎞 {gt('cam_sd_recordings', 'SD card recordings')}
        </button>
      </div>
    )
  }

  return (
    <div style={{ margin: '10px 18px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={label}>{gt('cam_sd_recordings', 'SD card recordings')}</span>
        <input type="date" value={date} max={localDate(new Date())} onChange={e => setDate(e.target.value)}
          style={{ fontSize: 12, padding: '3px 6px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--white-05)', color: 'inherit' }} />
        <button className="mini-btn" style={chip(false)} onClick={load} disabled={busy}>
          {busy ? gt('cam_sd_loading', 'Asking camera…') : gt('cam_sd_show', 'Show')}
        </button>
        {segs && <span style={{ fontSize: 11, color: 'var(--text3)' }}>{segs.length ? `${hhmm(segs[0].st)} – ${hhmm(segs[segs.length - 1].ed)}` : gt('cam_sd_none', 'No recordings that day')}</span>}
        {error && <span style={{ fontSize: 11, color: 'var(--danger, #f85149)' }}>{error}</span>}
      </div>
      {hours.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {hours.map(h => <span key={h} style={chip(h === hour)} onClick={() => setHour(h)}>{String(h).padStart(2, '0')}</span>)}
        </div>
      )}
      {inHour.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 6 }}>
          {inHour.map(s => <SdThumb key={s.st} seg={s} sdUrl={sdUrl} active={playing?.st === s.st} onClick={() => setPlaying(s)} />)}
        </div>
      )}
      {playing && (
        <video key={playing.st} src={`${sdUrl}/${playing.st}-${playing.ed}.mp4`} controls autoPlay playsInline muted onEnded={playNext}
          style={{ width: '100%', borderRadius: 14, background: '#000', aspectRatio: '16/9' }} />
      )}
    </div>
  )
}

function CameraModal({ cam, onClose, startFull = false }) {
  const videoRef      = useRef(null)
  const imgRef        = useRef(null)
  const pcRef         = useRef(null)
  const micTrackRef   = useRef(null)
  const snapTimerRef  = useRef(null)
  const [status, setStatus]   = useState('')
  const [imgSrc, setImgSrc]   = useState('')
  const [showVideo, setShowVideo] = useState(false)
  const [showNoSnap, setShowNoSnap] = useState(false)
  const [talking, setTalking] = useState(false)
  const [canTalk, setCanTalk] = useState(false)
  const [log, setLog]         = useState([])
  const [boxes, setBoxes]     = useState(null)
  const [stats, setStats]     = useState(null)
  const [timeline, setTimeline] = useState(null)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [classFilter, setClassFilter] = useState('all')
  const previewRef            = useRef(null)
  const wp                    = useWaypoints(cam?.waypoints || null)
  // full screen: 'native' (Fullscreen API) | 'window' (fills the window) | null
  const [full, setFull]       = useState(null)
  const [connectTry, setConnectTry] = useState(0)   // bumped by the Wake button to reconnect
  const [waking, setWaking] = useState(false)

  const enterFull = useCallback(() => {
    const el = previewRef.current
    if (!el) return
    const req = requestFs(el)
    if (!req) { setFull('window'); return }
    setFull('native')
    req.catch(() => setFull('window'))
  }, [])
  const exitFull = useCallback(() => { setFull(null); exitFs() }, [])
  const toggleFull = useCallback(() => (full ? exitFull() : enterFull()), [full, enterFull, exitFull])

  // leaving native full screen with the browser's own Esc / gesture
  useEffect(() => {
    const onChange = () => { if (!fsElement()) setFull((f) => (f === 'native' ? null : f)) }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
    }
  }, [])
  // closing the window or switching camera leaves full screen
  useEffect(() => { if (!cam) exitFull() }, [cam, exitFull])
  useEffect(() => {
    if (!cam || !startFull) return
    // after the open animation has laid the preview out
    const t = setTimeout(enterFull, 60)
    return () => clearTimeout(t)
  }, [cam, startFull, enterFull])

  const timelineClasses = useMemo(() => {
    if (!timeline) return []
    const set = new Set()
    timeline.forEach(entry => entry.classes.forEach(c => set.add(c.class)))
    return [...set].sort()
  }, [timeline])

  const filteredTimeline = useMemo(() => {
    if (!timeline) return null
    if (classFilter === 'all') return timeline
    return timeline.filter(entry => entry.classes.some(c => c.class === classFilter))
  }, [timeline, classFilter])

  const refreshSnap = useCallback((url) => {
    const next = new Image()
    next.onload = () => setImgSrc(next.src)
    next.src = `${url}?_=${Date.now()}`
  }, [])

  const closeStreams = useCallback(() => {
    if (snapTimerRef.current) { clearInterval(snapTimerRef.current); snapTimerRef.current = null }
    if (pcRef.current) { pcRef.current.close(); pcRef.current = null }
    if (micTrackRef.current) { micTrackRef.current.stop(); micTrackRef.current = null }
    setImgSrc('')
    if (videoRef.current) { videoRef.current.srcObject = null; videoRef.current.muted = true }
    setTalking(false)
    setCanTalk(false)
  }, [])

  useEffect(() => {
    if (!cam) return
    setShowVideo(false)
    setShowNoSnap(false)
    setStatus('')
    setImgSrc('')

    const hasWebrtc   = !!(cam.webrtcUrl   && cam.webrtcUrl.trim())
    const hasMjpeg    = !!(cam.mjpegUrl    && cam.mjpegUrl.trim())
    const hasSnapshot = !!(cam.snapshotUrl && cam.snapshotUrl.trim())

    let cancelled = false
    if (hasWebrtc) {
      setShowVideo(true)
      // Sleeping battery cameras (Tuya) need a wake-up before they answer
      const wake = cam.wakeUrl
        ? (setStatus(gt('cam_waking', 'Waking camera…')),
           fetch(cam.wakeUrl, { method: 'POST', credentials: 'same-origin' })
             .then(r => r.ok ? new Promise(res => setTimeout(res, 1500)) : null)
             .catch(() => null))
        : Promise.resolve()
      wake
        .then(() => {
          if (cancelled) throw new Error('cancelled')
          setStatus('WebRTC connecting…')
          return startWebRTC(videoRef.current, cam.webrtcUrl.trim(), !!cam.twoWayAudio)
        })
        .then(({ pc, micTrack }) => {
          if (cancelled) { pc.close(); return }
          pcRef.current = pc
          micTrackRef.current = micTrack
          setStatus('WebRTC live')
          // Unmute regardless of two-way audio — opening the modal is
          // itself a user gesture, so browsers allow audible autoplay here.
          // Only the Talk button (sending audio back) needs a mic track.
          if (videoRef.current) videoRef.current.muted = false
          if (micTrack) setCanTalk(true)
        })
        .catch(err => {
          if (cancelled) return
          console.error('[WebRTC]', err.message)
          setStatus(`WebRTC failed — ${err.message}`)
          setShowVideo(false)
          if (hasMjpeg) {
            setImgSrc(cam.mjpegUrl)
            setStatus('Fallback: MJPEG')
          } else if (hasSnapshot) {
            refreshSnap(cam.snapshotUrl)
            snapTimerRef.current = setInterval(() => refreshSnap(cam.snapshotUrl), 2000)
            setStatus('Fallback: snapshot (2 s)')
          } else {
            setShowNoSnap(true)
          }
        })
    } else if (hasMjpeg) {
      setImgSrc(cam.mjpegUrl)
      setStatus('MJPEG live stream')
    } else if (hasSnapshot) {
      refreshSnap(cam.snapshotUrl)
      snapTimerRef.current = setInterval(() => refreshSnap(cam.snapshotUrl), 2000)
      setStatus('Refreshing every 2 s')
    } else {
      setShowNoSnap(true)
    }

    return () => { cancelled = true; closeStreams() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cam, connectTry])

  const wakeAndReconnect = async () => {
    if (!cam?.wakeUrl || waking) return
    setWaking(true)
    setStatus(gt('cam_waking', 'Waking camera…'))
    try {
      const r = await fetch(cam.wakeUrl, { method: 'POST', credentials: 'same-origin' })
      if (!r.ok) {
        const j = await r.json().catch(() => ({}))
        setStatus(`${gt('cam_wake_failed', 'Wake failed')} — ${j.error || r.status}`)
        return
      }
      closeStreams()
      setConnectTry(n => n + 1)
    } catch (err) {
      setStatus(`${gt('cam_wake_failed', 'Wake failed')} — ${err.message}`)
    } finally {
      setWaking(false)
    }
  }

  // Event log + detection boxes: seed from API, then listen live for this camera
  useEffect(() => {
    if (!cam) return
    let cancelled = false
    setBoxes(null)
    setStats(null)
    setTimeline(null)
    setLightboxIndex(null)
    setClassFilter('all')
    fetch(`/api/camera-log?camera=${encodeURIComponent(cam.name)}&limit=100`)
      .then(r => r.json())
      .then(({ data }) => { if (!cancelled && data) setLog(data) })
      .catch(() => {})
    fetch(`/api/detection-boxes?camera=${encodeURIComponent(cam.name)}`)
      .then(r => r.json())
      .then(({ data }) => { if (!cancelled && data?.items?.length) setBoxes(data) })
      .catch(() => {})
    fetch(`/api/objectdetect/stats?camera=${encodeURIComponent(cam.name)}`)
      .then(r => r.json())
      .then(({ success, data }) => { if (!cancelled && success) setStats(data) })
      .catch(() => {})
    fetch(`/api/objectdetect/timeline?camera=${encodeURIComponent(cam.name)}&limit=30`)
      .then(r => r.json())
      .then(({ success, data }) => { if (!cancelled && success) setTimeline(data) })
      .catch(() => {})

    const socket = io('/', { transports: ['websocket'] })
    socket.on('camera-event', entry => {
      if (entry.camera !== cam.name) return
      setLog(prev => [entry, ...prev].slice(0, 100))
    })
    socket.on('detection-boxes', entry => {
      if (entry.camera !== cam.name) return
      setBoxes(entry)
    })
    return () => { cancelled = true; socket.disconnect() }
  }, [cam])

  useEffect(() => {
    const handler = e => {
      if (lightboxIndex !== null) {
        if (e.key === 'Escape') { e.stopPropagation(); setLightboxIndex(null) }
        else if (e.key === 'ArrowLeft')  setLightboxIndex(i => Math.max(0, i - 1))
        else if (e.key === 'ArrowRight') setLightboxIndex(i => Math.min((filteredTimeline?.length || 1) - 1, i + 1))
        return
      }
      if (e.key === 'Escape') { if (full) exitFull(); else onClose() }
      else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '')) toggleFull()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, lightboxIndex, filteredTimeline, full, exitFull, toggleFull])

  const talkStart = e => {
    if (!micTrackRef.current) return
    e.preventDefault()
    micTrackRef.current.enabled = true
    setTalking(true)
  }
  const talkStop = () => {
    if (!micTrackRef.current) return
    micTrackRef.current.enabled = false
    setTalking(false)
  }

  return (
    <AnimatePresence>
      {cam && (
        <motion.div key="backdrop"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, zIndex: 300,
            background: 'rgba(5,7,15,0.72)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18,
          }}>
          <motion.div key="card"
            initial={{ opacity: 0, scale: 0.88, y: 26 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={e => e.stopPropagation()}
            className="device-modal-glow"
            style={{
              ...(full === 'window' ? { transform: 'none' } : {}),
              position: 'relative', width: 'min(1520px, 96vw)', maxHeight: '90vh',
              display: 'flex', flexDirection: 'column',
              background: 'var(--modal-grad)',
              borderRadius: 'var(--sheet-radius)', overflow: 'hidden',
            }}>


            {/* header */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px 10px' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--modal-chip-bg)',
              }}><CameraIcon size={20} color="var(--modal-chip-ink)" /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="modal-device-title" style={{ fontSize: 20, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {cam?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--muted, #8b949e)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {cam?.url || status}
                </div>
              </div>
              <button onClick={onClose} title={gt('close', 'Close')} style={{
                width: 32, height: 32, borderRadius: 10, cursor: 'pointer', fontSize: 14,
                border: '1px solid var(--white-10)', background: 'var(--white-05)', color: 'var(--muted,#8b949e)',
              }}>✕</button>
            </div>

            {/* video/preview area */}
            <div ref={previewRef} className={full ? 'cam-full' : undefined} onDoubleClick={toggleFull}
              style={full
                ? { position: full === 'window' ? 'fixed' : 'relative', inset: 0, zIndex: 1000, width: full === 'window' ? '100vw' : '100%', height: full === 'window' ? '100dvh' : '100%', background: '#000', overflow: 'hidden' }
                : { position: 'relative', margin: '0 18px', borderRadius: 14, overflow: 'hidden', background: '#000', aspectRatio: '16/9' }}>
              <video ref={videoRef} autoPlay playsInline muted
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: showVideo ? 'block' : 'none' }} />
              {!showVideo && imgSrc && (
                <img ref={imgRef} src={imgSrc} alt={cam?.name} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
              )}
              {!showVideo && !imgSrc && showNoSnap && (
                <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:8, color:'var(--text3)' }}>
                  <CameraIcon size={40} color="var(--text3)" />
                  <span style={{ fontSize: 12 }}>{gt('cam_no_stream', 'No stream URL configured')}</span>
                </div>
              )}
              <DetectionBoxesOverlay containerRef={previewRef} boxes={boxes} />
              {cam?.wakeUrl && (
                <button onClick={wakeAndReconnect} disabled={waking}
                  title={gt('cam_wake_hint', 'Wake the battery camera and reconnect')}
                  style={{
                    position: 'absolute', left: 12, top: 12, height: 34, padding: '0 12px', borderRadius: 10,
                    display: 'flex', alignItems: 'center', gap: 6, cursor: waking ? 'default' : 'pointer',
                    fontSize: 12, fontWeight: 700, opacity: waking ? 0.6 : 1,
                    color: '#e9eef5', background: 'rgba(10,14,20,0.55)', border: '1px solid rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
                  }}>
                  ⏻ {waking ? gt('cam_waking_short', 'Waking…') : gt('cam_wake', 'Wake')}
                </button>
              )}
              <PtzPad ptzUrl={cam?.ptzUrl} zoom={cam?.ptzZoom !== false} large={!!full} />
              {cam?.waypoints && <WaypointsOnPicture wp={wp} large={!!full} />}
              <CameraPresets deviceId={cam?._smartthings ? cam._deviceId : null} />
              <button type="button" onClick={(e) => { e.stopPropagation(); toggleFull() }} onDoubleClick={(e) => e.stopPropagation()}
                title={gt(full ? 'cam_exit_fullscreen' : 'cam_fullscreen', full ? 'Exit full screen' : 'Full screen')}
                aria-label={gt(full ? 'cam_exit_fullscreen' : 'cam_fullscreen', full ? 'Exit full screen' : 'Full screen')}
                style={{ ...fsBtnStyle, ...(full ? { top: 'max(20px, env(safe-area-inset-top))', right: 'max(20px, env(safe-area-inset-right))', width: 56, height: 56, borderRadius: 16 } : {}) }}>
                {full ? <ExitFullIcon size={26} /> : <FullIcon size={16} />}
              </button>
              {full && <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', maxWidth: '60%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', top: 'max(30px, env(safe-area-inset-top))', zIndex: 2, color: '#fff', fontSize: 20, fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.7)', pointerEvents: 'none' }}>{cam?.name}</div>}
              {canTalk && (
                <button className="mini-btn"
                  onPointerDown={talkStart} onPointerUp={talkStop} onPointerLeave={talkStop} onPointerCancel={talkStop}
                  style={{
                    position: 'absolute', zIndex: 2, fontWeight: 700,
                    ...(full
                      ? { left: 'max(28px, env(safe-area-inset-left))', bottom: 'max(28px, env(safe-area-inset-bottom))', padding: '14px 22px', borderRadius: 16, fontSize: 18 }
                      : { left: 12, bottom: 12, padding: '7px 12px', borderRadius: 10, fontSize: 12 }),
                    color: talking ? '#fff' : '#e9eef5',
                    background: talking ? 'color-mix(in srgb, var(--accent) 75%, transparent)' : 'rgba(10,14,20,0.65)',
                    WebkitUserSelect: 'none', userSelect: 'none', touchAction: 'none',
                  }}>
                  🎤 {gt('cam_hold_to_talk', 'Hold to talk')}
                </button>
              )}
            </div>
            <div style={{ padding: '8px 18px 0', fontSize: 11, color: 'var(--text3)' }}>{status}</div>
            {cam?.sdUrl && <SdRecordings sdUrl={cam.sdUrl} />}

            {/* detection stats — from Mongo history, see object-detection.js's
                _saveDetectionRecords; empty (not shown) if mongo isn't configured */}
            {stats && (stats.today.length > 0 || stats.week.length > 0) && (
              <div style={{ margin: '10px 18px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {stats.today.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{gt('cam_stats_today', 'Today')}</span>
                    {stats.today.map(s => (
                      <span key={s.class} style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10, background: 'var(--white-05)', border: '1px solid var(--border)' }}>
                        {classIcon(s.class)} {s.class} ×{s.count}
                      </span>
                    ))}
                  </div>
                )}
                {stats.week.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{gt('cam_stats_week', '7 days')}</span>
                    {stats.week.map(s => (
                      <span key={s.class} style={{ fontSize: 11, color: 'var(--text3)' }}>
                        {s.class} ×{s.count}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* recent snapshots — thumbnail gallery of annotated Mongo
                snapshots, one per poll (see the /objectdetect/timeline route) */}
            {timeline && timeline.length > 0 && (
              <div style={{ margin: '10px 18px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{gt('cam_timeline', 'Recent snapshots')}</span>
                  {timelineClasses.length > 1 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <button onClick={() => { setClassFilter('all'); setLightboxIndex(null) }} style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 9, cursor: 'pointer',
                        border: '1px solid var(--border)',
                        background: classFilter === 'all' ? 'var(--accent)' : 'var(--white-05)',
                        color: classFilter === 'all' ? '#fff' : 'var(--text2)',
                      }}>{gt('cam_filter_all', 'All')}</button>
                      {timelineClasses.map(cls => (
                        <button key={cls} onClick={() => { setClassFilter(cls); setLightboxIndex(null) }} style={{
                          fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 9, cursor: 'pointer',
                          border: '1px solid var(--border)',
                          background: classFilter === cls ? 'var(--accent)' : 'var(--white-05)',
                          color: classFilter === cls ? '#fff' : 'var(--text2)',
                        }}>{classIcon(cls)} {cls}</button>
                      ))}
                    </div>
                  )}
                </div>
                {filteredTimeline.length === 0 ? (
                  <span style={{ fontSize: 11, color: 'var(--text3)', display: 'block', padding: '8px 0' }}>{gt('cam_timeline_none', 'No detections match this filter')}</span>
                ) : (
                  <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '6px 0 2px' }}>
                    {filteredTimeline.map((entry, i) => (
                      <button key={entry.imageId} className="cam-snap-thumb" onClick={() => setLightboxIndex(i)}
                        title={`${fmtLogTime(entry.ts)} — ${entry.classes.map(c => c.class).join(', ')}`}
                        style={{ flexShrink: 0, width: 96, textAlign: 'left', background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}>
                        <img src={`/api/objectdetect/image/${entry.imageId}`} alt={entry.classes.map(c => c.class).join(', ')}
                          loading="lazy"
                          style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)', display: 'block' }} />
                        <div style={{ fontSize: 9, color: 'var(--text3)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {fmtLogTime(entry.ts)} · {entry.classes.map(c => classIcon(c.class) + ' ' + c.class).join(', ')}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {cam?.waypoints && <CameraWaypoints wp={wp} />}
            {cam?.recordings && <CameraRecordings slug={cam.recordings} />}

            {/* event log */}
            <div style={{ margin: '12px 18px 18px', padding: '10px 12px', background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>{gt('cam_events', 'Events')}</span>
              </div>
              <div style={{ overflowY: 'auto', maxHeight: 160, display: 'flex', flexDirection: 'column', gap: 4 }}>
                {log.length === 0 && (
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>{gt('cam_no_events', 'No events yet')}</span>
                )}
                {log.map((entry, i) => {
                  // 'snapshot' entries' detail is the raw SmartThings media URL captured
                  // at that moment — it 400s/500s fetched directly (needs the PAT this
                  // app holds server-side, see api-routes.js), and the device's *current*
                  // image may have since moved on to a newer capture, so a plain link to
                  // it or to the always-current /snapshot route wouldn't show what this
                  // specific event actually captured. Route through the host-allowlisted
                  // proxy instead, which fetches this exact historical URL with auth.
                  const isSnapshotLink = entry.type === 'snapshot' && /^https?:\/\//.test(entry.detail || '')
                  return (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, alignItems: 'baseline' }}>
                      <span style={{ color: 'var(--text3)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{fmtLogTime(entry.ts)}</span>
                      <span style={{ color: 'var(--text)' }}>{logLabel(entry)}</span>
                      {isSnapshotLink ? (
                        <a
                          href={`/api/smartthings-camera/image-proxy?url=${encodeURIComponent(entry.detail)}`}
                          target="_blank" rel="noopener noreferrer"
                          style={{ color: 'var(--accent, #6ea8fe)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                        >
                          {gt('cam_view_image', 'View image')}
                        </a>
                      ) : entry.detail && (
                        <span style={{ color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.detail}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>

          {/* detection timeline lightbox — full-size viewer with prev/next,
              stacked above the camera modal itself (higher z-index) */}
          <AnimatePresence>
            {lightboxIndex !== null && filteredTimeline?.[lightboxIndex] && (
              <motion.div key="lightbox"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                onClick={() => setLightboxIndex(null)}
                style={{
                  position: 'fixed', inset: 0, zIndex: 400,
                  background: 'rgba(0,0,0,0.85)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24,
                }}>
                <img src={`/api/objectdetect/image/${filteredTimeline[lightboxIndex].imageId}`}
                  alt={filteredTimeline[lightboxIndex].classes.map(c => c.class).join(', ')}
                  onClick={e => e.stopPropagation()}
                  style={{ maxWidth: '90vw', maxHeight: '78vh', objectFit: 'contain', borderRadius: 10, boxShadow: '0 10px 40px rgba(0,0,0,0.6)' }} />
                <div style={{ marginTop: 12, fontSize: 13, color: '#fff', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <button onClick={e => { e.stopPropagation(); setLightboxIndex(i => Math.max(0, i - 1)) }}
                    disabled={lightboxIndex === 0}
                    style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 8, color: '#fff', padding: '6px 12px', cursor: lightboxIndex === 0 ? 'default' : 'pointer', opacity: lightboxIndex === 0 ? 0.35 : 1 }}>
                    ◀
                  </button>
                  <span>
                    {fmtLogTime(filteredTimeline[lightboxIndex].ts)} — {filteredTimeline[lightboxIndex].classes.map(c => `${classIcon(c.class)} ${c.class} ${Math.round(c.score * 100)}%`).join(', ')}
                    <span style={{ color: 'rgba(255,255,255,0.5)', marginLeft: 10 }}>{lightboxIndex + 1} / {filteredTimeline.length}</span>
                  </span>
                  <button onClick={e => { e.stopPropagation(); setLightboxIndex(i => Math.min(filteredTimeline.length - 1, i + 1)) }}
                    disabled={lightboxIndex === filteredTimeline.length - 1}
                    style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 8, color: '#fff', padding: '6px 12px', cursor: lightboxIndex === filteredTimeline.length - 1 ? 'default' : 'pointer', opacity: lightboxIndex === filteredTimeline.length - 1 ? 0.35 : 1 }}>
                    ▶
                  </button>
                  <button onClick={e => { e.stopPropagation(); setLightboxIndex(null) }}
                    style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 8, color: '#fff', padding: '6px 12px', cursor: 'pointer' }}>
                    ✕
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ── Top-level section ────────────────────────────────────────────────────
export default function Cameras() {
  const [cameras, setCameras] = useState([])
  const [openCam, setOpenCam] = useState(null)
  const [openFull, setOpenFull] = useState(false)
  const [hidden, setHidden]   = useState(() => localStorage.getItem('lsh-cameras-hidden') === '1')

  useEffect(() => {
    fetch('/api/cameras')
      .then(r => r.json())
      .then(({ data }) => setCameras(data || []))
      .catch(() => {})
  }, [])

  const toggleHidden = () => {
    const next = !hidden
    setHidden(next)
    localStorage.setItem('lsh-cameras-hidden', next ? '1' : '0')
  }

  if (!cameras.length) return null

  return (
    <div className="card" style={{ margin: '0 0 12px', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <div onClick={toggleHidden} title={hidden ? 'Show cameras' : 'Hide cameras'}
        style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none',
          padding: hidden ? '12px 14px' : '12px 14px 8px' }}>
        <CameraIcon size={15} color="var(--violet)" />
        <span style={{ fontSize: 13, fontWeight: 700 }}>{gt('cameras', 'Cameras')}</span>
        <span style={{ marginLeft: 'auto', color: 'var(--text3)', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {hidden && <span>{gt('hidden', 'hidden')}</span>}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: hidden ? 'rotate(-90deg)' : 'none', transition: 'transform 0.2s ease' }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>
      {!hidden && (
        <div style={{
          padding: '0 12px 12px', display: 'grid',
          /* Larger 2×2-style camera cards (Homey-like) — full-width on a
             phone, two-up on a tablet, more on desktop. */
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12,
        }}>
          {cameras.map(cam => <CameraCard key={cam.name} cam={cam} onOpen={(c, o) => { setOpenFull(!!o?.full); setOpenCam(c) }} />)}
        </div>
      )}
      <CameraModal cam={openCam} startFull={openFull} onClose={() => setOpenCam(null)} />
    </div>
  )
}
