import { useState, useCallback, useEffect, useMemo, useRef, memo, lazy, Suspense } from 'react'
import {
  resolveIcon, CAT_ICON_COMPONENT, GridPowerIcon,
  SwitchOutletIcon, BulbIcon, ShutterIcon, ThermometerIcon,
  HumidityIcon, MotionIcon, DoorIcon, SecurityIcon, PlugIcon, SensorIcon, RelayIcon, MyIcon,
  BatteryIcon, SignalIcon, PowerIcon, StarIcon, CameraIcon,
} from './Icons'
// the device popup and the Graphs tab load on first use (prefetched when the browser is idle)
const loadModal = () => import('./DeviceModal')
const DeviceModal = lazy(loadModal)
const StatsView   = lazy(() => import('./StatsView'))
import { gt }      from '../i18n'
import { useMotionClips, MOTION_CLIPS_URL } from '../hooks/useMotionClips'
import { flowTemperature, curveParams } from '../heatingCurve'
import { acView, acSummary, acText, fmtTemp, MODE_COLOR } from '../acModel'
import { EDIT_EMOJI } from '../emoji'
import EnergyFlow from './EnergyFlow'
import EnergySourcePicker from './EnergySourcePicker'
import { resolveEnergy, hasSolarEdge, hasSolarAccelerator, loadEnergySources, saveEnergySources } from '../energySources'
import HomePlan from './HomePlan'
import Cameras from './Cameras'
import YaleDoorbells from './YaleDoorbells'
import SystemMetrics from './SystemMetrics'
import MicrocontrollerIndex from './MicrocontrollerIndex'
import RelayPanel from './RelayPanel'
import DashboardGrid, { hasCustomLayout, seedLayoutFromDevices, isWidgetPinned } from './DashboardGrid'
import WeatherForecast from './WeatherForecast'
import MusicHub from './MusicHub'
import HomeHero from './HomeHero'
import HomeModel3D from './HomeModel3D'
import HomeEditor from './HomeEditor'
import ScenesSection from './Scenes'
import CityGuideCard, { CityGuidePage, useGuide } from './CityGuide'
import RoomServiceCard, { useRoomService } from './RoomServiceCard'
import LaundryCard, { useLaundry } from './LaundryCard'
import { useHomePrefs, orderSections, isTileWide } from '../homePrefs'

const FIBARO_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  shutter:     ShutterIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  power:       PlugIcon,
  door:        DoorIcon,
  motion:      MotionIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

const SATEL_SENSOR_ICON = {
  motion:     MotionIcon,
  contact:    DoorIcon,
  violation:  SecurityIcon,
  tamper:     SecurityIcon,
  armed:      SecurityIcon,
  alarm:      SecurityIcon,
  fire_alarm: SecurityIcon,
  output:     RelayIcon,
  input:      SensorIcon,
}

const SUPPLA_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  shutter:     ShutterIcon,
  gate:        DoorIcon,
  lock:        DoorIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  binary:      SensorIcon,
  power:       PlugIcon,
  energy:      PlugIcon,
}

const SMARTTHINGS_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  shutter:     ShutterIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  power:       PlugIcon,
  energy:      PlugIcon,
  motion:      MotionIcon,
  door:        DoorIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

const LOXONE_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  shutter:     ShutterIcon,
  gate:        DoorIcon,
  temperature: ThermometerIcon,
  security:    SecurityIcon,
  door:        DoorIcon,
  sensor:      SensorIcon,
}

const SHELLY_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  power:       PlugIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  door:        DoorIcon,
  motion:      MotionIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

const ESPHOME_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  shutter:     ShutterIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  power:       PlugIcon,
  energy:      PlugIcon,
  motion:      MotionIcon,
  door:        DoorIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

const KNX_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  power:       PlugIcon,
  energy:      PlugIcon,
  motion:      MotionIcon,
  door:        DoorIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

const ARDUINO_SENSOR_ICON = {
  switch:      SwitchOutletIcon,
  dimmer:      BulbIcon,
  temperature: ThermometerIcon,
  humidity:    HumidityIcon,
  light:       BulbIcon,
  power:       PlugIcon,
  energy:      PlugIcon,
  motion:      MotionIcon,
  door:        DoorIcon,
  security:    SecurityIcon,
  sensor:      SensorIcon,
}

// Auth via same-origin session cookie (see useLSH.js) — no hardcoded token.
const H = { 'Content-Type': 'application/json' }

// ── Toast ─────────────────────────────────────────────────────────────────────
let _setToast = null
export function Toast() {
  const [msg, setMsg] = useState(null)
  _setToast = setMsg
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(null), 1800)
    return () => clearTimeout(t)
  }, [msg])
  if (!msg) return null
  return (
    <div style={{
      position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)',
      background: msg.ok ? 'rgba(48,209,88,0.95)' : 'rgba(255,69,58,0.95)',
      color:'#fff', padding:'8px 20px', borderRadius:24,
      fontSize:13, fontWeight:600, backdropFilter:'blur(12px)',
      zIndex:9999, boxShadow:'0 4px 20px rgba(0,0,0,0.4)', pointerEvents:'none',
    }}>
      {msg.text}
    </div>
  )
}
function toast(ok, text) { _setToast?.({ ok, text }) }

async function sendCommand(key, sensor, value) {
  try {
    const res  = await fetch(`/api/device/${key}/command`, {
      method:'POST', credentials:'same-origin', headers:H, body:JSON.stringify({ sensor, value }),
    })
    const json = await res.json().catch(() => ({}))
    if (!json.success) throw new Error(json.error || `HTTP ${res.status}`)
    toast(true, `✓ ${sensor} → ${value}`)
    return true
  } catch(e) {
    console.error('sendCommand:', key, sensor, value, e)
    toast(false, `✗ ${e.message}`)
    return false
  }
}


// ── Categories ────────────────────────────────────────────────────────────────
// Shutters, venetian blinds, awnings: a position/slat control, a cover
// reading, or a cover category. Somfy lights and plugs stay out.
const BLIND_CATEGORIES = new Set(['cover', 'blind', 'blinds', 'shutter', 'curtain', 'awning'])
function isBlind(d) {
  if (BLIND_CATEGORIES.has(d.category)) return true
  const sensors = d.sensors || []
  if (d.type === 'somfy') return !sensors.some(s => s.capabilityId === 'light' || s.capabilityId === 'intensity')
  return sensors.some(s => s.capabilityId === 'position' || s.capabilityId === 'orientation' || s.capabilityId === 'windowShade')
    || d.readings?.cover_position != null
}

export function getGroup(d) {
  if (['vebus','battery','solarcharger'].includes(d.type)) return 'Victron'
  if (isBlind(d)) return 'Blinds'
  if (['auxair', 'daikin', 'gree', 'midea', 'melcloud', 'sensibo'].includes(d.type)) return 'Climate'
  if (d.type === 'zehnder' || d.category === 'ventilation') return 'Climate'
  if (d.type === 'smarttub') return 'Climate'
  if (d.type === 'heatingcurve' || d.type === 'emodule') return 'Climate'
  if (d.type === 'sonos' || d.type === 'radio' || d.type === 'musicassistant')  return 'Media'
  if (d.type === 'googlehome' || d.type === 'googletv' || d.type === 'sony') return 'Media'
  if (d.type === 'denon' || d.type === 'lgwebos')  return 'Media'
  if (d.type === 'ezviz') return d.kind === 'smart plug' ? 'Switches' : 'Security'
  if (d.type === 'beosound') return 'Media'
  const r = d.readings || {}
  const k = Object.keys(r)
  if (k.includes('temperature') || k.includes('humidity')) return 'Climate'
  if (k.includes('motion') || k.includes('contact') || k.includes('presence')) return 'Security'
  if (r.switch?.value != null && (r.level?.value != null || r.hue?.value != null || r.colorTemperature?.value != null)) return 'Lighting'
  if (r.switch?.value != null) return 'Switches'
  if (k.includes('battery') && !k.includes('switch')) return 'Sensors'
  return 'Other'
}

const CATS = ['All','Victron','Lighting','Switches','Blinds','Climate','Media','Security','Sensors','Other','Plan','Graphs','Guide']
// views that aren't a device category
const VIEW_CATS = ['All','Plan','Graphs','Guide']

// ── Heating curve tile body ─────────────────────────────────────────────────
// The curve over outdoor −20…+20 °C with the current point (outdoor →
// flow, room correction included), and slope −/+ in 0.1 steps.
function HeatingCurveTile({ device, merged, cmd }) {
  const r = device.readings || {}
  const v = (p) => { const x = merged[p]?.value ?? r[p]?.value; return x == null ? null : Number(x) }
  const p = curveParams({ room: v('room'), slope: v('slope'), shift: v('shift'), minFlow: device.minFlow, maxFlow: device.maxFlow })
  const outdoor = v('outdoorTemperature'), flow = v('flowTemperature'), rooms = v('roomTemperature')
  // every room sensor behind the average (Hue, tado, …), coldest first
  const sources = useMemo(() => {
    try {
      const list = JSON.parse(merged.roomReadings?.value ?? r.roomReadings?.value ?? '[]')
      return (Array.isArray(list) ? list : []).filter(s => s && s.v != null).sort((a, b) => (a.s || 0) - (b.s || 0) || a.v - b.v)
    } catch { return [] }
  }, [merged.roomReadings?.value, r.roomReadings?.value])
  const W = 220, H = 64, lo = Math.min(20, p.minFlow), hi = Math.max(p.maxFlow, lo + 10)
  const x = (o) => ((Math.min(20, Math.max(-20, o)) + 20) / 40) * W
  const y = (f) => H - 4 - ((f - lo) / (hi - lo)) * (H - 8)
  const pts = []
  for (let o = -20; o <= 20; o += 2) pts.push(`${x(o).toFixed(1)},${y(flowTemperature(o, p)).toFixed(1)}`)
  const step = (d) => (e) => { e.stopPropagation(); cmd('slope', Math.round(Math.min(3.5, Math.max(0.2, p.slope + d)) * 10) / 10) }
  return (
    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height: 56, display: 'block' }} aria-hidden="true">
        <line x1={x(0)} x2={x(0)} y1="0" y2={H} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
        <polyline points={pts.join(' ')} fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
        {outdoor != null && flow != null && (
          <circle cx={x(outdoor)} cy={y(flow)} r="4" fill="var(--orange)" stroke="var(--bg, #fff)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
        )}
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text2)' }}>
        <button className="mini-btn" onClick={step(-0.1)} title={gt('heating_curve_slope', 'Slope')}
          style={{ width: 22, height: 22, borderRadius: 6, color: 'var(--text)', fontSize: 14 }}>−</button>
        <span style={{ fontWeight: 700, color: 'var(--text)', minWidth: 64, textAlign: 'center' }}>
          {gt('heating_curve_slope', 'Slope')} {p.slope.toFixed(1)}
        </span>
        <button className="mini-btn" onClick={step(0.1)} title={gt('heating_curve_slope', 'Slope')}
          style={{ width: 22, height: 22, borderRadius: 6, color: 'var(--text)', fontSize: 14 }}>+</button>
        {rooms != null && (
          <span style={{ marginLeft: 'auto' }}>{gt('heating_curve_rooms', 'Rooms')} {rooms.toFixed(1)}°C / {p.room.toFixed(1)}°C</span>
        )}
      </div>
      {sources.length > 0 && (
        <div className="curve-rooms">
          {sources.map(s => (
            <span key={s.k} data-setpoint={s.s ? '' : undefined}
              data-state={s.s ? undefined : s.v < p.room - 0.5 ? 'cold' : s.v > p.room + 0.5 ? 'warm' : 'ok'}
              title={s.s ? gt('heating_curve_setpoint', 'Setpoint') : undefined}>
              <i/>{s.n}<b>{Number(s.v).toFixed(1)}°</b>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Toggle ────────────────────────────────────────────────────────────────────
function Toggle({ on, onChange }) {
  // iOS/Homey switch — visuals live in global.css (.ios-switch); the negative
  // margin + padding grows the tap target without changing the drawn size.
  return (
    <div role="switch" aria-checked={on} data-on={String(on)}
      onClick={e => { e.stopPropagation(); onChange(!on) }}
      style={{ padding:8, margin:-8, cursor:'pointer', WebkitTapHighlightColor:'transparent' }}>
      <div className="ios-switch" data-on={String(on)} />
    </div>
  )
}

// ── Brightness slider ─────────────────────────────────────────────────────────
function Slider({ value, onCommit, color='var(--accent-lt)' }) {
  const [local, setLocal] = useState(value ?? 100)
  useEffect(() => { setLocal(value ?? 100) }, [value])
  return (
    <input type="range" min={1} max={100} value={local}
      onChange={e => setLocal(Number(e.target.value))}
      onMouseUp={e => onCommit(Number(e.target.value))}
      onTouchEnd={() => onCommit(local)}
      onClick={e => e.stopPropagation()}
      style={{
        width:'100%', height:4, appearance:'none', WebkitAppearance:'none',
        background:`linear-gradient(to right, ${color} ${local}%, var(--white-10) ${local}%)`,
        borderRadius:2, outline:'none', cursor:'pointer',
        padding:'10px 0', margin:'-10px 0',
      }}
    />
  )
}

// ── CT slider ─────────────────────────────────────────────────────────────────
function CTSlider({ value, onCommit }) {
  const min=2700, max=6500
  const toPct = v => Math.round(((v||4000)-min)/(max-min)*100)
  const fromPct = p => Math.round(min+(p/100)*(max-min))
  const [local, setLocal] = useState(toPct(value))
  useEffect(() => { setLocal(toPct(value)) }, [value])
  return (
    <input type="range" min={0} max={100} value={local}
      onChange={e => setLocal(Number(e.target.value))}
      onMouseUp={e => onCommit(fromPct(Number(e.target.value)))}
      onTouchEnd={() => onCommit(fromPct(local))}
      onClick={e => e.stopPropagation()}
      style={{
        width:'100%', height:3, appearance:'none', WebkitAppearance:'none',
        background:'linear-gradient(to right, #ff9f3c, #fff, #b8d4ff)',
        borderRadius:2, outline:'none', cursor:'pointer',
      }}
    />
  )
}

// ── RGB color picker ──────────────────────────────────────────────────────────
function hslToHex(h, s, l = 50) {
  s /= 100; l /= 100
  const k = n => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const hex = x => Math.round(x * 255).toString(16).padStart(2, '0')
  return `#${hex(f(0))}${hex(f(4))}${hex(f(8))}`
}

// hueDeg: 0-360, sat: 0-100; onCommit(hueDeg, sat)
function ColorPicker({ hueDeg, sat, onCommit }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:4, marginBottom:3 }}>
      <span style={{ fontSize:10, color:'var(--text2)', flex:1 }}>RGB Color</span>
      <input type="color" value={hslToHex(hueDeg ?? 0, sat ?? 100)}
        onClick={e => e.stopPropagation()}
        onChange={e => {
          const v = e.target.value
          const r = parseInt(v.slice(1,3),16), g = parseInt(v.slice(3,5),16), b = parseInt(v.slice(5,7),16)
          const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max - min
          let h = 0
          if (d) {
            h = max === r ? (60*((g-b)/d)+360)%360
              : max === g ? (60*((b-r)/d)+120)%360
              : (60*((r-g)/d)+240)%360
          }
          const s = max === 0 ? 0 : (d/max)*100
          onCommit(Math.round(h), Math.round(s))
        }}
        style={{ width:32, height:32, border:'none', borderRadius:6, cursor:'pointer' }} />
    </div>
  )
}

// ── Device Tile ───────────────────────────────────────────────────────────────
// memo: the useLSH update merge keeps object identity for untouched devices,
// so a socket tick only re-renders the tiles whose readings actually changed
export const DeviceTile = memo(function DeviceTile({ device, onCommand, onOpen, revealIndex }) {
  const [localState, setLocalState] = useState({})
  const [dragLevel, setDragLevel] = useState(null)
  const homePrefs = useHomePrefs() // per-device tile size (Edit Home View / device popup)
  const dimDrag = useRef(null)
  const suppressClick = useRef(false)
  const r = device.readings || {}

  useEffect(() => {
    setLocalState({})
  }, [device.readings])

  const merged = { ...r }
  Object.entries(localState).forEach(([k,v]) => {
    merged[k] = { ...(merged[k]||{}), value: v }
  })

  const cmd = useCallback((sensor, value) => {
    setLocalState(s => ({ ...s, [sensor]: value }))
    onCommand(device.key, sensor, value)
  }, [device.key, onCommand])

  const isOn     = merged.switch?.value===1 || merged.switch?.value==='on' || merged.switch?.value===true
  const level    = Math.round(merged.level?.value ?? 100)
  const ct       = merged.colorTemperature?.value ?? 4000
  const hasSwitch= r.switch != null
  const hasLevel = r.level != null
  const hasMy    = (device.sensors || []).some(s => s.path === 'my') // Somfy "my" favourite
  const hasUpDn  = device.type !== 'lgwebos' && (device.sensors || []).some(s => s.path === 'up') // Somfy RTS ▲/▼ (a TV's remote arrows aren't blinds)
  const hasCT    = r.colorTemperature != null
  const hasColor = r.hue != null && r.saturation != null
  const hasTemp  = r.temperature != null
  const hasHum   = r.humidity != null
  const hasBatt  = r.battery != null
  const hasMot   = r.motion != null
  const hasPres  = r.presence != null
  const motActive  = merged.motion?.value===1||merged.motion?.value==='active'
  const presActive = merged.presence?.value===1||merged.presence?.value==='present'
  const IconComp = resolveIcon(device)

  const activeColor = hasMot||hasPres ? 'var(--orange)'
                    : hasTemp||hasHum  ? 'var(--teal)'
                    : !hasSwitch       ? 'var(--accent-lt)'
                    : 'var(--accent)'

  const isPool    = device.type === 'bayrol'
  const isFibaro  = device.type === 'fibaro'
  const isSatel   = device.type === 'satel'
  const isSupla   = device.type === 'suppla'
  const isArduino = device.type === 'arduino'
  const isKnx     = device.type === 'knx'
  const isEsphome = device.type === 'esphome'
  const isShelly  = device.type === 'shelly'
  const isLoxone       = device.type === 'loxone'
  const isSmartthings  = device.type === 'smartthings'
  const isTradfri      = device.type === 'tradfri'
  const isHue          = device.type === 'hue'
  const isWled         = device.type === 'wled'
  // air conditioners (AuxAir and the shared AC model) — see src/acModel.js
  const ac        = acView(device, merged)
  const isAC      = !!ac
  // radio (src/radio-devices.js: the media player's speakers) has the same play / volume / mute tile
  const isSonos  = device.type === 'sonos' || device.type === 'radio' || device.type === 'musicassistant'
  const isRadio  = device.type === 'radio'
  // LG webOS TVs share the Denon tile: power, volume, mute, source pills (inputs)
  const isTv     = device.type === 'lgwebos'
  const isDenon  = device.type === 'denon' || isTv
  const isSpa    = device.type === 'smarttub'
  const isCurve  = device.type === 'heatingcurve'
  // Bento-style: media players and dimmable lights earn a wider card (room for
  // now-playing/transport, or a full-width brightness slider) the way Homey
  // features them, instead of a cramped 1×1 tile.
  const isWide   = isTileWide(device, homePrefs) // default + the user's Edit Home View override

  // Mirrors HEAT_MODES order in src/smarttub-client.js — value is the index
  const SPA_MODES = ['Eco','Day','Auto','Ready','Rest']

  const denonPower      = isDenon ? (merged.power?.value  === 1 || merged.power?.value  === true) : false
  const denonVolume     = isDenon ? (merged.volume?.value ?? 50) : 50
  const denonMute       = isDenon ? (merged.mute?.value   === 1 || merged.mute?.value   === true) : false
  const denonInput      = isTv ? (merged.appName?.value ?? '') : isDenon ? (merged.input?.value  ?? '') : ''
  const denonInputIdx   = isTv ? (Number(merged.input?.value) || 0) - 1 : isDenon ? (merged.input_idx?.value ?? 0) : 0
  // inputNames lives on the sensor descriptor (spread into readings by getDeviceReadings)
  const denonInputNames = isTv
    ? [...String(device.sensors?.find(s => s.path === 'input')?.hint || '').matchAll(/(\d+) = ([^,]+)/g)].filter(m => m[1] !== '0').map(m => m[2].trim())
    : isDenon
    ? (r.input_idx?.inputNames ?? device.sensors?.find(s => s.path === 'input_idx')?.inputNames ?? [])
    : []

  const sonosPlaying = isSonos ? (merged.playing?.value === 1 || merged.playing?.value === true) : false
  const sonosVolume  = isSonos ? (merged.volume?.value  ?? 50) : 50
  const sonosMute    = isSonos ? (merged.mute?.value    === 1 || merged.mute?.value === true) : false
  const radioTitle   = isRadio ? (merged.title?.value ?? '') : ''
  const sonosTrack   = isRadio ? (merged.stationName?.value || radioTitle) : isSonos ? (merged.track?.value   ?? '') : ''
  const sonosArtist  = isRadio ? (radioTitle !== sonosTrack ? radioTitle : '') : isSonos ? (merged.artist?.value  ?? '') : ''

  const spaWater   = isSpa ? (merged.water_temp?.value ?? r.water_temp?.value) : null
  const spaSetTemp = isSpa ? (merged.set_temp?.value   ?? r.set_temp?.value)   : null
  const spaMode    = isSpa ? (merged.heat_mode?.value  ?? r.heat_mode?.value ?? 2) : 2
  const spaHeater  = isSpa ? (merged.heater?.value === 1 || merged.heater?.value === true) : false
  const spaOnline  = isSpa ? ((merged.online?.value ?? r.online?.value ?? 1) === 1) : true
  // Pump/light toggle rows — path-keyed readings like the other platforms
  const spaSensors = isSpa ? (device.sensors || [])
    .filter(s => s.type === 'boolean' && s.controllable)
    .map(s => ({ ...s, value: (merged[s.path] ?? r[s.path])?.value })) : []

  const acOn      = !!ac?.on

  // For SmartThings: extract sensor values from path-keyed readings
  const smartthingsSensors = isSmartthings ? (device.sensors || []).filter(s => !s.hidden).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For Loxone: extract sensor values from path-keyed readings
  const loxoneSensors = isLoxone ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For Shelly: extract sensor values from path-keyed readings
  const shellySensors = isShelly ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For ESPHome: extract sensor values from domain/id-keyed readings
  const espSensors = isEsphome ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For KNX: extract sensor values from group-address-keyed readings
  const knxSensors = isKnx ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For Arduino: extract sensor values from path-keyed readings
  const arduinoSensors = isArduino ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For Suppla: extract sensor values from path-keyed readings
  const suplaSensors = isSupla ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // For Satel: extract sensor values from path-keyed readings
  const satelSensors = isSatel ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []
  // Roller shutter = a controllable windowShade sensor (output pair). Shown as a
  // cover control (Open/Stop/Close), not raw output rows.
  const satelShutter      = isSatel && satelSensors.some(s => s.path === 'windowShade' && s.controllable)
  const satelShutterState = satelSensors.find(s => s.path === 'state')?.value
  const satelShutterOpen  = (satelSensors.find(s => s.path === 'windowShade')?.value) === 1

  // For TRADFRI: extract sensor values from path-keyed readings
  const tradfriSensors = isTradfri ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []

  // System inputs (8, 9, 12, 13) have special display with icons
  const systemInputLabels = { 8: 'Battery', 9: 'AC Mains', 12: 'GSM', 13: 'Temperature' }
  const systemInputIcons = { 8: BatteryIcon, 9: PowerIcon, 12: SignalIcon, 13: ThermometerIcon }
  const satelSystemInputs = isSatel ? satelSensors.filter(s => {
    const inputNum = parseInt(s.path.split('/')[2])
    return systemInputLabels[inputNum]
  }).map(s => {
    const inputNum = parseInt(s.path.split('/')[2])
    return { ...s, inputNum, label: systemInputLabels[inputNum], icon: systemInputIcons[inputNum] }
  }) : []

  // For Fibaro rooms: extract sensor values from numeric-path readings
  const fibaroSensors = isFibaro ? (device.sensors || []).map(s => ({
    ...s,
    value: (merged[s.path] ?? r[s.path])?.value,
  })) : []
  const fibaroSwitches = fibaroSensors.filter(s => s.type === 'boolean' && s.controllable)
  const fibaroTemps    = fibaroSensors.filter(s => s.unit === '°C' && s.value != null)
  const fibaroOnCount  = fibaroSwitches.filter(s => s.value === true || s.value === 1).length

  const statusText = dragLevel != null ? (dragLevel > 0 ? `${dragLevel}%` : 'Off') : (() => {
    if (isDenon) {
      if (!denonPower) return 'Standby'
      const parts = []
      if (denonInput) parts.push(denonInput)
      parts.push(`${Math.round(denonVolume)}%`)
      if (denonMute)  parts.push('Muted')
      return parts.join(' · ') || 'On'
    }
    if (isSonos) {
      if (sonosTrack) return sonosPlaying ? sonosTrack : `⏸ ${sonosTrack}`
      return sonosPlaying ? 'Playing' : 'Stopped'
    }
    if (isAC) return acSummary(ac)
    if (isFibaro) {
      const parts = []
      if (fibaroSwitches.length) parts.push(`${fibaroOnCount}/${fibaroSwitches.length} on`)
      if (fibaroTemps.length)    parts.push(`${Number(fibaroTemps[0].value).toFixed(1)}°C`)
      return parts.join(' · ') || `${fibaroSensors.length} sensors`
    }
    if (isCurve) {
      const v = (p) => merged[p]?.value ?? r[p]?.value
      const parts = []
      if (v('flowTemperature') != null)    parts.push(`→ ${Number(v('flowTemperature')).toFixed(1)}°C`)
      if (v('outdoorTemperature') != null) parts.push(`${Number(v('outdoorTemperature')).toFixed(1)}°C ${gt('heating_curve_outside', 'outside')}`)
      return parts.join(' · ') || '—'
    }
    if (isSpa) {
      if (!spaOnline) return 'Offline'
      const parts = []
      if (spaWater   != null) parts.push(`${Number(spaWater).toFixed(1)}°C`)
      if (spaSetTemp != null) parts.push(`→ ${Number(spaSetTemp).toFixed(1)}°C`)
      parts.push(spaHeater ? 'Heating' : (SPA_MODES[spaMode] || 'Auto'))
      return parts.join(' · ')
    }
    if (isPool) {
      const ph  = merged.ph?.value
      const orp = merged.orp?.value
      const parts = []
      if (ph  != null) parts.push(`pH ${Number(ph).toFixed(1)}`)
      if (orp != null) parts.push(`${orp} mV`)
      return parts.join(' · ') || '—'
    }
    if (hasTemp)  return `${merged.temperature?.value}°C${hasHum ? ` · ${merged.humidity?.value}%` : ''}`
    if (hasMot)   return motActive ? 'Motion' : 'Clear'
    if (hasPres)  return presActive ? 'Present' : 'Away'
    if (r['Pv/V']?.value != null) return `${Number(r['Pv/V'].value).toFixed(1)} V`
    if (r['Yield/Total']?.value != null) return `${Number(r['Yield/Total'].value).toFixed(0)} kWh`
    if (hasLevel && isOn) return `${level}%`
    return isOn ? 'On' : 'Off'
  })()

  // Drag-to-dim: a horizontal swipe across a dimmable light's tile sets its
  // brightness relative to where it was (Homey-style); vertical movement is
  // left to page scrolling and a plain tap still opens the popup. Dragging up
  // from off turns the light on, dragging to 0 turns it off.
  const canDim = hasLevel && hasSwitch && !hasMy && !hasUpDn
  const dimming = dragLevel != null
  const shownOn = dimming ? dragLevel > 0 : isOn
  const shownLevel = dimming ? dragLevel : level
  const onDimDown = e => {
    if (!canDim || e.button > 0 || e.target.closest('button, input, [role="switch"], .tile-icon')) return
    dimDrag.current = { x: e.clientX, y: e.clientY, from: isOn ? level : 0, active: false, w: e.currentTarget.offsetWidth }
    // Mouse: claim the pointer straight away. WebKit (Safari, the macOS app's
    // WKWebView) otherwise starts a text-selection / native drag on press and
    // the moves never reach us. Touch keeps the default so the page can scroll.
    if (e.pointerType === 'mouse') {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }
  const onDimMove = e => {
    const d = dimDrag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (!d.active) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        d.active = true
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId)
      } else {
        if (Math.abs(dy) > 10) dimDrag.current = null // it's a scroll
        return
      }
    }
    setDragLevel(Math.round(Math.max(0, Math.min(100, d.from + (dx / Math.max(1, d.w)) * 120))))
  }
  const onDimUp = () => {
    const d = dimDrag.current
    dimDrag.current = null
    if (!d?.active) return
    suppressClick.current = true
    const v = dragLevel ?? d.from
    if (v <= 0) { if (isOn) cmd('switch', 0) }
    else {
      cmd('level', v)
      if (!isOn) cmd('switch', 1)
    }
    setDragLevel(null)
  }

  const tileOn = (shownOn && hasSwitch) || (isAC && acOn) || (isSonos && sonosPlaying) || (isDenon && denonPower) || (isSpa && spaHeater)

  return (
    <div onClick={() => { if (suppressClick.current) { suppressClick.current = false; return } onOpen?.(device.key) }}
      className={`device-tile${isWide ? ' wide' : ''}`} data-on={String(tileOn)} data-cat={getGroup(device)}
      // Dimmable light that's on: brightness drawn as a fill level (CSS reads --level)
      data-dim={hasLevel && shownOn ? '' : undefined}
      data-dimming={dimming || undefined}
      onPointerDown={canDim ? onDimDown : undefined}
      onPointerMove={canDim ? onDimMove : undefined}
      onPointerUp={canDim ? onDimUp : undefined}
      onPointerCancel={canDim ? () => { dimDrag.current = null; setDragLevel(null) } : undefined}
      onDragStart={canDim ? e => e.preventDefault() : undefined}
      style={{
      padding: '14px',
      display: 'flex', flexDirection: 'column',
      minHeight: 124,
      ...(canDim ? { touchAction: 'pan-y', userSelect: 'none', WebkitUserSelect: 'none' } : null),
      ...(revealIndex != null ? { '--i': revealIndex } : null),
      ...(hasLevel && shownOn ? { '--level': shownLevel } : null),
    }}>

      {/* Top row: icon left + control right */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        {/* Apple-Home-style: tapping the icon toggles, the rest of the tile opens the popup */}
        <div className="tile-icon" data-on={String(tileOn)}
          role={hasSwitch && !isSonos && !isAC ? 'button' : undefined}
          onClick={hasSwitch && !isSonos && !isAC ? e => { e.stopPropagation(); cmd('switch', isOn ? 0 : 1) } : undefined}
          style={hasSwitch && !isSonos && !isAC ? { cursor: 'pointer' } : undefined}>
          <IconComp size={21} color={tileOn ? '#fff' : activeColor} />
        </div>

        <div style={{ flexShrink:0 }}>
          {isDenon && (
            <Toggle on={denonPower} onChange={val => cmd('power', val ? 1 : 0)} />
          )}
          {isSonos && (
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('playing', sonosPlaying ? 0 : 1) }}
              style={{
                width:34, height:34, borderRadius:10,
                background: sonosPlaying ? 'color-mix(in srgb, var(--accent) 25%, transparent)' : undefined,
                color: sonosPlaying ? 'var(--tile-on-ink)' : 'var(--text2)',
                fontSize:15,
              }}>
              {sonosPlaying ? '⏸' : '▶'}
            </button>
          )}
          {isAC && (
            <Toggle on={acOn} onChange={val => cmd(...ac.cmd.power(val))} />
          )}
          {!isSonos && !isAC && hasSwitch && (
            <Toggle on={isOn} onChange={val => cmd('switch', val ? 1 : 0)} />
          )}
          {!isSonos && !isAC && !hasSwitch && (hasMot||hasPres) && (
            <span style={{
              width:9, height:9, borderRadius:'50%', display:'block', marginTop:3,
              background: (motActive||presActive) ? 'var(--orange)' : 'var(--white-12)',
            }}/>
          )}
          {!isSonos && !isAC && !hasSwitch && hasBatt && (
            <span style={{ fontSize:11, fontWeight:700, marginTop:2, display:'block',
              color:(merged.battery?.value??100)<20?'var(--red)':(merged.battery?.value??100)<50?'var(--orange)':'var(--green)' }}>
              {merged.battery?.value}%
            </span>
          )}
        </div>
      </div>

      {/* Sliders when on */}
      {tileOn && (hasLevel || hasCT) && (
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:10 }}>
          {hasLevel && <Slider value={shownLevel} onCommit={v => cmd('level', v)} />}
          {hasCT    && <CTSlider value={ct}  onCommit={v => cmd('colorTemperature', v)} />}
        </div>
      )}

      {/* RGB colour wheel for Hue / WLED lights (hue stored 0-100 → degrees) */}
      {tileOn && (isHue || isWled) && hasColor && (
        <div style={{ marginTop:10 }} onClick={e => e.stopPropagation()}>
          <ColorPicker
            hueDeg={(merged.hue?.value ?? 0) * 3.6}
            sat={merged.saturation?.value ?? 100}
            onCommit={(h, s) => cmd('color', { hue: Math.round(h / 3.6), saturation: s })}
          />
        </div>
      )}

      {/* Somfy RTS ▲ / My / ▼ (or lone My for io covers) */}
      {(hasMy || hasUpDn) && (
        <div style={{ marginTop:8, display:'flex', gap:6 }}>
          {hasUpDn && (
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('up', 1) }} title="Up"
              style={{ flex:1, padding:'7px 10px', borderRadius:9, fontSize:13, fontWeight:700, color:'var(--text2)' }}>
              ▲
            </button>
          )}
          {hasMy && (
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('my', 1) }}
              title="Move to favourite (My) position"
              style={{ flex:1, padding:'7px 10px', borderRadius:9, color:'var(--text2)' }}>
              <MyIcon size={18} />
            </button>
          )}
          {hasUpDn && (
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('down', 1) }} title="Down"
              style={{ flex:1, padding:'7px 10px', borderRadius:9, fontSize:13, fontWeight:700, color:'var(--text2)' }}>
              ▼
            </button>
          )}
        </div>
      )}

      {/* AC controls: mode pills + set temperature */}
      {isAC && acOn && (
        <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:6 }}>
          <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
            {ac.modes.map(m => (
              <button key={m} onClick={e => { e.stopPropagation(); cmd(...ac.cmd.mode(m)) }}
                style={{
                  fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:6, border:'none',
                  background: ac.mode === m ? MODE_COLOR[m] : 'var(--white-08)',
                  color: ac.mode === m ? '#fff' : 'var(--text2)', cursor:'pointer',
                }}>
                {acText(m)}
              </button>
            ))}
          </div>
          {ac.mode !== 'fan' && (
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <button className="mini-btn" onClick={e => { e.stopPropagation(); if (ac.setTemp != null) cmd(...ac.cmd.temp(Math.max(ac.min, ac.setTemp - ac.step))) }}
                style={{ width:22, height:22, borderRadius:6, color:'var(--text)', fontSize:14 }}>−</button>
              <span style={{ fontSize:12, fontWeight:700, color:'var(--tile-on-ink)', minWidth:36, textAlign:'center' }}>
                {fmtTemp(ac.setTemp)}
              </span>
              <button className="mini-btn" onClick={e => { e.stopPropagation(); if (ac.setTemp != null) cmd(...ac.cmd.temp(Math.min(ac.max, ac.setTemp + ac.step))) }}
                style={{ width:22, height:22, borderRadius:6, color:'var(--text)', fontSize:14 }}>+</button>
              {ac.fan != null && <span style={{ fontSize:10, color:'var(--text3)', marginLeft:4 }}>{acText('fanSpeed')}: {acText(ac.fans[ac.fan] || 'auto')}</span>}
            </div>
          )}
        </div>
      )}

      {isCurve && <HeatingCurveTile device={device} merged={merged} cmd={cmd}/>}

      {/* SmartTub controls: heat mode pills + set temp */}
      {isSpa && spaOnline && (
        <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:6 }}>
          {/* Heat mode pills */}
          <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
            {SPA_MODES.map((m, i) => (
              <button key={m} onClick={e => { e.stopPropagation(); cmd('heat_mode', i) }}
                style={{
                  fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:6, border:'none',
                  background: spaMode === i ? 'var(--accent)' : 'var(--white-08)',
                  color: spaMode === i ? '#fff' : 'var(--text2)', cursor:'pointer',
                }}>
                {m}
              </button>
            ))}
          </div>
          {/* Set temp +/- (spa range 15–40°C, 0.5° steps — see smarttub-client.js) */}
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); if (spaSetTemp != null) cmd('set_temp', Math.max(15, spaSetTemp - 0.5)) }}
              style={{ width:22, height:22, borderRadius:6, color:'var(--text)', fontSize:14 }}>−</button>
            <span style={{ fontSize:12, fontWeight:700, color:'var(--tile-on-ink)', minWidth:42, textAlign:'center' }}>
              {spaSetTemp != null ? `${Number(spaSetTemp).toFixed(1)}°C` : '—'}
            </span>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); if (spaSetTemp != null) cmd('set_temp', Math.min(40, spaSetTemp + 0.5)) }}
              style={{ width:22, height:22, borderRadius:6, color:'var(--text)', fontSize:14 }}>+</button>
            {spaHeater && <span style={{ fontSize:10, color:'var(--orange)', marginLeft:4 }}>heating</span>}
          </div>
        </div>
      )}

      {/* Denon controls */}
      {isDenon && denonPower && (
        <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:5 }}>
          {/* Input selection pills */}
          {denonInputNames.length > 0 && (
            <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
              {denonInputNames.map((name, i) => (
                <button key={name} onClick={e => { e.stopPropagation(); isTv ? cmd('input', i + 1) : cmd('input_idx', i) }}
                  style={{
                    fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:6, border:'none',
                    background: denonInputIdx === i ? 'var(--accent)' : 'var(--white-08)',
                    color: denonInputIdx === i ? '#fff' : 'var(--text2)', cursor:'pointer',
                    WebkitTapHighlightColor:'transparent',
                  }}>
                  {name}
                </button>
              ))}
            </div>
          )}
          {/* Mute + step buttons */}
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('mute', denonMute ? 0 : 1) }}
              style={{
                width:24, height:24, borderRadius:7, flexShrink:0,
                background: denonMute ? 'rgba(255,69,58,0.2)' : undefined,
                color: denonMute ? '#ff453a' : 'var(--text2)', fontSize:11,
              }}>
              {denonMute ? '🔇' : '🔊'}
            </button>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('volume_down', true) }}
              style={{ width:20, height:20, borderRadius:6, flexShrink:0, color:'var(--text2)', fontSize:12 }}>
              −
            </button>
            <span style={{ fontSize:9, color:'var(--text3)', flexShrink:0, minWidth:22, textAlign:'right' }}>
              {Math.round(denonVolume)}
            </span>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('volume_up', true) }}
              style={{ width:20, height:20, borderRadius:6, flexShrink:0, color:'var(--text2)', fontSize:12 }}>
              +
            </button>
          </div>
          {/* Volume slider — own row so it spans the full tile width */}
          <Slider value={denonVolume} onCommit={v => cmd('volume', v)} color="var(--accent)" />
        </div>
      )}

      {/* Sonos controls */}
      {isSonos && (
        <div style={{ marginTop:8, display:'flex', flexDirection:'column', gap:5 }}>
          {sonosArtist && (
            <div style={{ fontSize:9, color:'var(--text3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {sonosArtist}
            </div>
          )}
          {/* Prev / Next / Mute */}
          <div style={{ display:'flex', alignItems:'center', gap:4 }}>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd(isRadio ? 'prevStation' : 'prev', true) }}
              style={{ flex:1, height:24, borderRadius:7, color:'var(--text2)', fontSize:12 }}>⏮</button>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd(isRadio ? 'nextStation' : 'next', true) }}
              style={{ flex:1, height:24, borderRadius:7, color:'var(--text2)', fontSize:12 }}>⏭</button>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); cmd('mute', sonosMute ? 0 : 1) }}
              style={{ width:28, height:24, borderRadius:7,
                background: sonosMute ? 'color-mix(in srgb, var(--red) 18%, transparent)' : undefined,
                color: sonosMute ? 'var(--red)' : 'var(--text2)', fontSize:12 }}>
              {sonosMute ? '🔇' : '🔊'}
            </button>
          </div>
          {/* Volume slider */}
          <div style={{ display:'flex', alignItems:'center', gap:6 }}>
            <span style={{ fontSize:9, color:'var(--text3)', flexShrink:0, width:22, textAlign:'right' }}>{sonosVolume}%</span>
            <Slider value={sonosVolume} onCommit={v => cmd('volume', v)} color="var(--accent)" />
          </div>
        </div>
      )}

      {/* Bottom: name + status */}
      <div style={{ marginTop:'auto', paddingTop:10 }}>
        <div className="tile-name">
          {device.label}
        </div>
        <div className="tile-status" style={{
          marginTop:2,
          ...(!tileOn && (motActive||presActive) ? { color:'var(--orange)' } : null),
        }}>
          {statusText}
        </div>
        {isFibaro && fibaroSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {fibaroSensors.slice(0,5).map(s => {
              const on  = s.value === true || s.value === 1
              const Icon = FIBARO_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'boolean' && s.controllable
              const isReadBool = s.type === 'boolean' && !s.controllable
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                    : isReadBool
                      ? <span style={{ fontSize:10, color: on ? 'var(--tile-on-ink)' : 'var(--text3)', fontWeight:600 }}>{on ? 'Yes' : 'No'}</span>
                      : <span style={{ fontSize:10, color:'var(--text2)' }}>{s.value != null ? `${Number(s.value).toFixed(s.unit === '°C' ? 1 : 0)}${s.unit || ''}` : '—'}</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isSmartthings && smartthingsSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {/* Color picker for devices with color control (SmartThings hue is 0-100) */}
            {(() => {
              const hueSensor = smartthingsSensors.find(s => s.path === 'hue')
              const satSensor = smartthingsSensors.find(s => s.path === 'saturation')
              if (!hueSensor || !satSensor) return null
              return (
                <ColorPicker key="color-picker"
                  hueDeg={(hueSensor.value ?? 0) * 3.6}
                  sat={satSensor.value ?? 100}
                  onCommit={(h, s) => cmd('color', { hue: Math.round(h / 3.6), saturation: s })}
                />
              )
            })()}
            {smartthingsSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = SMARTTHINGS_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              const isColor  = s.type === 'color'
              if (isColor) return null
              if (s.path === 'hue' || s.path === 'saturation') return null
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label || s.name}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? (s.writeOn||'on') : (s.writeOff||'off'))} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isTradfri && tradfriSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {/* Color picker for TRADFRI RGB lights (hue is 0-360 degrees) */}
            {(() => {
              const hueSensor = tradfriSensors.find(s => s.path === 'hue')
              const satSensor = tradfriSensors.find(s => s.path === 'saturation')
              if (!hueSensor || !satSensor) return null
              return (
                <ColorPicker key="color-picker"
                  hueDeg={hueSensor.value ?? 0}
                  sat={satSensor.value ?? 100}
                  onCommit={(h, s) => cmd('color', { hue: h, saturation: s })}
                />
              )
            })()}
            {tradfriSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              if (s.path === 'hue' || s.path === 'saturation' || s.path === 'color') return null
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <span style={{ fontSize:12, color:'var(--tile-on-ink)' }}>◆</span>
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? (s.writeOn||1) : (s.writeOff||0))} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isLoxone && loxoneSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {loxoneSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = LOXONE_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? (s.writeOn||'on') : (s.writeOff||'off'))} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isShelly && shellySensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {shellySensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = SHELLY_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isEsphome && espSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {espSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = ESPHOME_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.controllable && s.type === 'boolean'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label || s.name}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isKnx && knxSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {knxSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = KNX_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isArduino && arduinoSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {arduinoSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = ARDUINO_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {isSupla && suplaSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {suplaSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = SUPPLA_SENSOR_ICON[s.sensorType] || SensorIcon
              const isToggle = s.type === 'toggle'
              const isRange  = s.type === 'range'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on || (isRange && s.value > 0) ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {isToggle
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? (s.writeOn||'on') : (s.writeOff||'off'))} />
                    : s.value != null
                      ? <span style={{ fontSize:10, color:'var(--text2)', flexShrink:0, maxWidth:'55%', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{`${typeof s.value === 'number' ? s.value.toFixed(s.unit === '°C' ? 1 : 0) : s.value}${s.unit || ''}`}</span>
                      : <span style={{ fontSize:10, color:'var(--text3)' }}>—</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {/* Satel roller shutter (output pair): Open / Stop / Close cover control */}
        {isSatel && satelShutter && (
          <div style={{ marginTop:6 }}>
            <div style={{ fontSize:10, color:'var(--text2)', marginBottom:4, textTransform:'capitalize' }}>
              {satelShutterState === 'opening' ? '▲ Opening…' : satelShutterState === 'closing' ? '▼ Closing…' : (satelShutterOpen ? 'Open' : 'Closed')}
            </div>
            <div style={{ display:'flex', gap:6 }}>
              <button className="mini-btn" title="Open" onClick={e => { e.stopPropagation(); cmd('windowShade', 'open') }}
                style={{ flex:1, padding:'7px 10px', borderRadius:9, fontSize:13, fontWeight:700, color: satelShutterState==='opening' ? 'var(--accent)' : 'var(--text2)' }}>▲</button>
              <button className="mini-btn" title="Stop" onClick={e => { e.stopPropagation(); cmd('windowShade', 'stop') }}
                style={{ flex:1, padding:'7px 10px', borderRadius:9, fontSize:13, fontWeight:700, color:'var(--text2)' }}>■</button>
              <button className="mini-btn" title="Close" onClick={e => { e.stopPropagation(); cmd('windowShade', 'close') }}
                style={{ flex:1, padding:'7px 10px', borderRadius:9, fontSize:13, fontWeight:700, color: satelShutterState==='closing' ? 'var(--accent)' : 'var(--text2)' }}>▼</button>
            </div>
          </div>
        )}
        {isSatel && !satelShutter && satelSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {satelSensors.map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = SATEL_SENSOR_ICON[s.sensorType] || SecurityIcon
              const iconColor = s.sensorType === 'fire_alarm' ? (on ? '#ff9f0a'            : 'var(--text3)')
                              : s.sensorType === 'alarm'     ? (on ? 'var(--red)' : 'var(--text3)')
                              : s.sensorType === 'violation' ? (on ? 'var(--orange)'       : 'var(--text3)')
                              : s.sensorType === 'motion'    ? (on ? 'var(--accent)'       : 'var(--text3)')
                              : s.sensorType === 'contact'   ? (on ? 'var(--orange)'       : 'var(--green)')
                              : on ? 'var(--tile-on-ink)' : 'var(--text3)'
              // Real-world wording for the live reading: a PIR shows Motion/Clear,
              // a reed switch Open/Closed; everything else keeps a plain Yes/No.
              const stateText = s.sensorType === 'motion'  ? (on ? 'Motion' : 'Clear')
                              : s.sensorType === 'contact' ? (on ? 'Open'   : 'Closed')
                              : (on ? 'Yes' : 'No')
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={iconColor} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  {s.controllable
                    ? <Toggle on={on} onChange={val => cmd(s.path, val ? (s.writeOn||'on') : (s.writeOff||'off'))} />
                    : <span style={{ fontSize:10, color: iconColor, fontWeight:600 }}>{stateText}</span>
                  }
                </div>
              )
            })}
          </div>
        )}
        {satelSystemInputs.length > 0 && (
          <div style={{ marginTop:12, paddingTop:8, borderTop:'1px solid #21262d', display:'flex', flexDirection:'column', gap:3 }}>
            <div style={{ fontSize:9, fontWeight:600, color:'var(--text2)', textTransform:'uppercase', letterSpacing:'0.5px' }}>System Inputs</div>
            {satelSystemInputs.map(s => {
              const ok = s.value === 1 || s.value === true
              const Icon = s.icon
              const statusColor = ok ? 'var(--green)' : 'var(--red)'
              const statusText = ok ? 'OK' : 'FAULT'
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={statusColor} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.label}</span>
                  </div>
                  <span style={{ fontSize:10, color: statusColor, fontWeight:700 }}>{statusText}</span>
                </div>
              )
            })}
          </div>
        )}
        {isSpa && spaSensors.length > 0 && (
          <div style={{ marginTop:6, display:'flex', flexDirection:'column', gap:3 }}>
            {spaSensors.slice(0,5).map(s => {
              const on   = s.value === 1 || s.value === true
              const Icon = s.path.startsWith('light_') ? BulbIcon : RelayIcon
              return (
                <div key={s.path} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, overflow:'hidden', flex:1 }}>
                    <Icon size={12} color={on ? 'var(--tile-on-ink)' : 'var(--text3)'} />
                    <span style={{ fontSize:10, color:'var(--text2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.name}</span>
                  </div>
                  <Toggle on={on} onChange={val => cmd(s.path, val ? 1 : 0)} />
                </div>
              )
            })}
          </div>
        )}
        {isPool && (() => {
          const temp = merged.temperature?.value
          const salt = merged.salt?.value
          const parts = []
          if (temp != null) parts.push(`${Number(temp).toFixed(1)}°C`)
          if (salt != null) parts.push(`${Number(salt).toFixed(1)} g/L`)
          return parts.length > 0 ? (
            <div style={{ fontSize:10, marginTop:2, color:'var(--text3)', fontWeight:500 }}>
              {parts.join(' · ')}
            </div>
          ) : null
        })()}
      </div>
    </div>
  )
})

// ── Main ──────────────────────────────────────────────────────────────────────
// Small popover to pick a room's sidebar icon (PIN-gated like device edits)
function RoomIconEditor({ room, current, onClose }) {
  const [icon, setIcon] = useState(current || '')
  const [busy, setBusy] = useState(false)
  const [err,  setErr]  = useState(null)

  const save = async () => {
    setBusy(true); setErr(null)
    let pin = sessionStorage.getItem('lsh-edit-pin') || ''
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(`/api/room/${encodeURIComponent(room)}/icon`, {
          method: 'POST', credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ icon, pin }),
        })
        if (res.status === 403) {
          const entered = window.prompt(gt('pin_prompt', 'Enter edit PIN'))
          if (entered == null) { setBusy(false); return }
          pin = entered.trim()
          sessionStorage.setItem('lsh-edit-pin', pin)
          continue
        }
        const d = await res.json()
        if (!d.success) throw new Error(d.error || 'Save failed')
        setBusy(false); onClose()
        return
      } catch (e) { setErr(e.message); setBusy(false); return }
    }
    setErr(gt('wrong_pin', 'Wrong PIN')); setBusy(false)
  }

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:400, background:'rgba(0,0,0,0.45)',
      display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'min(340px, 92vw)', background:'var(--card)',
        border:'1px solid var(--border-lt)', borderRadius:16, padding:16, boxShadow:'var(--shadow-2)' }}>
        <div style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>
          {gt('room_icon', 'Room icon')} — {room}
        </div>
        <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginBottom:12 }}>
          <button onClick={() => setIcon('')} title={gt('edit_icon_default', 'Default icon')}
            style={{ width:32, height:32, borderRadius:8, cursor:'pointer', fontSize:13,
              border:`1.5px solid ${icon === '' ? 'var(--accent)' : 'var(--white-12)'}`,
              background: icon === '' ? 'var(--accent-dim)' : 'var(--white-05)' }}>
            🏠
          </button>
          {EDIT_EMOJI.map(e => (
            <button key={e} onClick={() => setIcon(e)}
              style={{ width:32, height:32, borderRadius:8, cursor:'pointer', fontSize:17, lineHeight:1,
                border:`1.5px solid ${icon === e ? 'var(--accent)' : 'var(--white-12)'}`,
                background: icon === e ? 'var(--accent-dim)' : 'var(--white-05)' }}>
              {e}
            </button>
          ))}
        </div>
        {err && <div style={{ fontSize:12, color:'var(--red)', marginBottom:8 }}>{err}</div>}
        <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
          <button onClick={onClose} disabled={busy}
            style={{ padding:'7px 14px', borderRadius:8, border:'1px solid var(--white-12)', cursor:'pointer',
              background:'var(--white-05)', color:'var(--text2)', fontSize:12, fontWeight:600 }}>
            {gt('cancel', 'Cancel')}
          </button>
          <button onClick={save} disabled={busy}
            style={{ padding:'7px 16px', borderRadius:8, border:'none', cursor:'pointer',
              background:'var(--accent)', color:'#fff', fontSize:12, fontWeight:700, opacity: busy ? 0.6 : 1 }}>
            {busy ? '…' : gt('save', 'Save')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DeviceList({ devices, energy, roomsMeta = {}, onToggleRelay, scenes = [], runScene, reloadScenes }) {
  // fetch the device popup's code once the dashboard is idle, so the first tap opens instantly
  useEffect(() => {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1500))
    const id = idle(() => { loadModal().catch(() => {}) })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [])
  const [openKey, setOpenKey] = useState(() => new URLSearchParams(window.location.search).get('device'))
  const openDevice = openKey ? devices.find(d => d.key === openKey) : null
  const [cat, setCat] = useState(() => {
    const c = new URLSearchParams(window.location.search).get('cat')
    return CATS.includes(c) ? c : 'All'
  })
  const [originFilter, setOriginFilter] = useState(() => {
    const saved = localStorage.getItem('originFilter')
    return saved ? new Set(JSON.parse(saved)) : new Set()
  })
  const [roomFilter, setRoomFilter] = useState(null)
  const [editingRoom, setEditingRoom] = useState(null)
  const [customLayoutActive, setCustomLayoutActive] = useState(hasCustomLayout)
  const [energyHidden, setEnergyHidden] = useState(() => localStorage.getItem('hideEnergy') === '1')
  const toggleEnergy = () => {
    const next = !energyHidden
    localStorage.setItem('hideEnergy', next ? '1' : '0')
    setEnergyHidden(next)
  }
  const [energySources, setEnergySources] = useState(loadEnergySources)
  const changeEnergySources = next => { saveEnergySources(next); setEnergySources(next) }
  const canMixEnergy = hasSolarEdge(energy) || hasSolarAccelerator(energy)
  const resolvedEnergy = useMemo(
    () => resolveEnergy(energy, energySources),
    [energy, energySources],
  )

  // EV chargers (up to 10, one card each on the Energy tab — see
  // EnergyFlow.jsx) rather than routed through the solar/battery/grid/loads
  // brand picker above, which exists to mix two specific brands per metric,
  // not to total an arbitrary number of charger devices.
  const evDevices = useMemo(() => devices.filter(d => d.category === 'ev-charger').slice(0, 10), [devices])

  const onCommand = useCallback((key, sensor, value) => {
    sendCommand(key, sensor, value)
  }, [])

  // Count devices by origin
  const originCounts = {}
  for (const d of devices) {
    const o = d.type || 'unknown'
    originCounts[o] = (originCounts[o] || 0) + 1
  }
  const allOrigins = ['All', ...Object.keys(originCounts).sort()]

  const toggleOriginFilter = (origin) => {
    const newFilter = new Set(originFilter)
    if (origin === 'All') {
      newFilter.clear()
    } else {
      if (newFilter.has(origin)) {
        newFilter.delete(origin)
      } else {
        newFilter.add(origin)
      }
    }
    setOriginFilter(newFilter)
    localStorage.setItem('originFilter', JSON.stringify(Array.from(newFilter)))
  }

  const visible = (cat === 'All' ? devices : devices.filter(d => getGroup(d) === cat))
    .filter(d => !originFilter.has(d.type || 'unknown'))
    .filter(d => !roomFilter || d.room === roomFilter)

  const rooms = [...new Set(devices.map(d => d.room).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const onCount = devices.filter(d => { const sw=d.readings?.switch?.value; return sw===1||sw==='on'||sw===true }).length
  const liveCount = devices.filter(d => Object.values(d.readings||{}).some(v=>v?.value!=null)).length

  // Counts per category
  const counts = {}
  for (const d of devices) {
    const g = getGroup(d); counts[g] = (counts[g]||0)+1
  }

  // ── Customisable home view (the "All" tab) ──
  const motionClips = useMotionClips()
  const guide = useGuide()
  const roomService = useRoomService()
  const laundry = useLaundry()
  const homePrefs = useHomePrefs()
  const [homeEditing, setHomeEditing] = useState(false)
  const hiddenDevSet = new Set(homePrefs.hiddenDevices)
  const homeVisible = visible.filter(d => !hiddenDevSet.has(d.key))
  const devByKey = new Map(devices.map(d => [d.key, d]))
  const favDevices = homePrefs.favs.map(k => devByKey.get(k)).filter(Boolean)
  const homeSections = [
    { id: 'hero',      label: gt('home_sec_hero', 'Summary') },
    ...(guide ? [{ id: 'guide', label: gt('home_sec_guide', 'Welcome guide') }] : []),
    ...(roomService?.enabled && !roomService?.hideHotelServices ? [{ id: 'room-service', label: gt('home_sec_roomservice', 'Room service') }] : []),
    ...(laundry?.enabled && !laundry?.hideHotelServices ? [{ id: 'laundry', label: gt('home_sec_laundry', 'Laundry') }] : []),
    { id: 'scenes',    label: gt('scenes', 'Scenes'), count: scenes.filter(s => s.enabled !== false).length },
    ...(energy ? [{ id: 'energy', label: gt('energy', 'Energy'), Icon: GridPowerIcon }] : []),
    { id: 'model3d',   label: gt('home_sec_model', '3D model') },
    { id: 'music',     label: gt('home_sec_music', 'Music') },
    { id: 'weather',   label: gt('home_sec_weather', 'Weather forecast') },
    { id: 'doorbells', label: gt('home_sec_doorbells', 'Doorbells') },
    { id: 'system',    label: gt('home_sec_system', 'System monitor') },
    { id: 'mcu',       label: gt('home_sec_mcu', 'Microcontroller index') },
    { id: 'cameras',   label: gt('home_sec_cameras', 'Cameras') },
    { id: 'favs',      label: gt('home_favs', 'Favourites'), Icon: StarIcon, count: favDevices.length },
    ...CATS.filter(c => !VIEW_CATS.includes(c) && counts[c])
      .map(c => ({ id: 'cat:' + c, label: gt('cat_' + c.toLowerCase(), c), Icon: CAT_ICON_COMPONENT[c], count: counts[c] })),
  ]
  const homeOrder = orderSections(homeSections.map(x => x.id), homePrefs.order)
  // A titled tile grid — the favourites section and each device category
  // (same header style: icon, name, count, on-count badge).
  const renderTileSection = (key, label, Icon, items) => {
    const onN = items.filter(d => { const sw = d.readings?.switch?.value; return sw===1 || sw==='on' || sw===true }).length
    return (
      <div data-cat={key === 'favs' ? undefined : key}>
        <div className="tile-sec-head">
          {Icon && <span className={`tile-sec-ic${key === 'favs' ? ' fav' : ''}`}><Icon size={15} color={key === 'favs' ? 'var(--gold)' : 'var(--cat-c, var(--accent-lt))'} /></span>}
          <span className="tile-sec-title">{label}</span>
          <span className="tile-sec-count">{items.length}</span>
          {onN > 0 && <span className="badge badge-yellow">{onN} {gt('b_on', 'on')}</span>}
        </div>
        <div className="device-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))', gap:10 }}>
          {items.map((d, i) => (
            <DeviceTile key={d.key} device={d} onCommand={onCommand} onOpen={setOpenKey} revealIndex={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{ display:'flex', height:'100%', overflow:'hidden' }}>

      {/* ── Sidebar ── */}
      <div className="device-sidebar" style={{
        width: 180, flexShrink:0,
        background: 'var(--sidebar)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection:'column',
        padding: '16px 10px',
        overflowY: 'auto',
        gap: 2,
      }}>
        <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em',
          color:'var(--text3)', padding:'0 6px', marginBottom:8 }}>
          {gt('rooms_cats', 'Rooms & Categories')}
        </div>

        {CATS.filter(c => c==='All' || c==='Graphs' || c==='Plan' || (c==='Guide' && guide) || counts[c]).map(c => {
          const cnt    = c==='All' ? devices.length : c==='Graphs' ? '📊' : c==='Plan' ? '🗺' : c==='Guide' ? '📍' : (counts[c]||0)
          const active = cat === c
          const CatIcon = CAT_ICON_COMPONENT[c]
          return (
            <button key={c} onClick={() => { setCat(c); setRoomFilter(null) }} className="side-btn" data-active={String(active)} data-cat={c}>
              <CatIcon size={16} color={active ? 'var(--cat-c, var(--accent-lt))' : 'var(--text3)'} />
              <span style={{ flex:1 }}>{c === 'Graphs' ? gt('tab', 'Graphs') : c === 'Guide' ? gt('cat_guide', 'Guide') : gt('cat_' + c.toLowerCase(), c)}</span>
              <span style={{
                fontSize:10, fontWeight:600, padding:'1px 6px', borderRadius:8,
                background: active ? 'color-mix(in srgb, var(--cat-c, var(--accent)) 28%, transparent)' : 'var(--white-06)',
                color: active ? 'var(--cat-c, var(--accent-lt))' : 'var(--text3)',
              }}>{cnt}</span>
            </button>
          )
        })}

        {/* Rooms (from device customizations) */}
        {rooms.length > 0 && (
          <div style={{ marginTop:16, paddingTop:12, borderTop:'1px solid var(--sep)' }}>
            <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em',
              color:'var(--text3)', padding:'0 6px', marginBottom:8 }}>
              {gt('rooms', 'Rooms')}
            </div>
            {rooms.map(r => {
              const active = roomFilter === r
              const cnt = devices.filter(d => d.room === r).length
              return (
                <button key={r} onClick={() => { setRoomFilter(active ? null : r); setCat('All') }}
                  className="side-btn room-btn" data-active={String(active)}>
                  <span style={{ fontSize:13 }}>{roomsMeta[r]?.icon || '🏠'}</span>
                  <span style={{ flex:1 }}>{r}</span>
                  <span className="room-edit" title={gt('room_icon', 'Room icon')}
                    onClick={e => { e.stopPropagation(); setEditingRoom(r) }}
                    style={{ fontSize:11, color:'var(--text3)', padding:'0 2px' }}>✎</span>
                  <span style={{
                    fontSize:10, fontWeight:600, padding:'1px 6px', borderRadius:8,
                    background: active ? 'color-mix(in srgb, var(--accent) 30%, transparent)' : 'var(--white-06)',
                    color: active ? 'var(--accent-lt)' : 'var(--text3)',
                  }}>{cnt}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Origin Filter */}
        <div style={{ marginTop:16, paddingTop:12, borderTop:'1px solid var(--sep)' }}>
          <div style={{ fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em',
            color:'var(--text3)', padding:'0 6px', marginBottom:8 }}>
            {gt('origin_platform', 'Origin / Platform')}
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:2 }}>
            {allOrigins.map(o => {
              const cnt = o === 'All' ? devices.length : originCounts[o] || 0
              const hidden = o !== 'All' && originFilter.has(o)
              return (
                <button key={o} onClick={() => toggleOriginFilter(o)} className="side-btn" style={{
                  padding:'6px 10px', fontSize:12,
                  textTransform:'capitalize',
                  ...(hidden ? { background:'rgba(255,69,58,0.1)', color:'var(--text3)', opacity:0.6 } : {}),
                }}>
                  <div style={{
                    width:16, height:16, borderRadius:4, border:'1.5px solid var(--border)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    background: hidden ? 'transparent' : 'transparent',
                    flexShrink:0,
                  }}>
                    {!hidden && o !== 'All' ? (
                      <div style={{ width:8, height:8, background:'var(--accent)', borderRadius:2 }}/>
                    ) : o === 'All' && originFilter.size === 0 ? (
                      <div style={{ width:8, height:8, background:'var(--accent)', borderRadius:2 }}/>
                    ) : null}
                  </div>
                  <span style={{ flex:1 }}>{o}</span>
                  <span style={{
                    fontSize:10, fontWeight:600, padding:'1px 5px', borderRadius:6,
                    background: 'var(--white-06)',
                    color: 'var(--text3)',
                    minWidth: '24px', textAlign: 'center'
                  }}>{cnt}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Stats footer */}
        <div style={{ marginTop:'auto', padding:'12px 6px 0', borderTop:'1px solid var(--sep)' }}>
          <div style={{ fontSize:11, color:'var(--text3)', marginBottom:6 }}>Status</div>
          <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11 }}>
              <span style={{ color:'var(--text3)' }}>Devices on</span>
              <span style={{ color:'var(--yellow)', fontWeight:600 }}>{onCount}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11 }}>
              <span style={{ color:'var(--text3)' }}>Live</span>
              <span style={{ color:'var(--green)', fontWeight:600 }}>{liveCount}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:11 }}>
              <span style={{ color:'var(--text3)' }}>Total</span>
              <span style={{ color:'var(--text2)', fontWeight:600 }}>{devices.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tile Grid ── */}
      <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column' }}>

        {/* Mobile category pills (hidden on desktop via CSS) */}
        <div className="mobile-cat-pills" style={{
          display:'none',
          overflowX:'auto', flexShrink:0,
          padding:'10px 12px',
          gap:8,
          borderBottom:'1px solid var(--border)',
          scrollbarWidth:'none',
          WebkitOverflowScrolling:'touch',
        }}>
          {CATS.filter(c => c==='All' || c==='Graphs' || c==='Plan' || (c==='Guide' && guide) || counts[c]).map(c => {
            const active = cat === c
            const CatIcon = CAT_ICON_COMPONENT[c]
            return (
              <button key={c} onClick={() => setCat(c)} className="cat-pill" data-active={String(active)} data-cat={c}>
                <CatIcon size={13} color={active ? '#fff' : 'var(--text3)'} />
                {c}
                {active && counts[c] && (
                  <span style={{ fontSize:10, fontWeight:700, background:'var(--white-20)', borderRadius:8, padding:'1px 5px' }}>
                    {c === 'All' ? devices.length : counts[c]}
                  </span>
                )}
              </button>
            )
          })}
          {motionClips && (
            <a href={MOTION_CLIPS_URL} className="cat-pill" data-active="false" style={{ textDecoration:'none' }}>
              <CameraIcon size={13} color="var(--text3)" />
              {gt('nav_clips', 'Clips')}
            </a>
          )}
        </div>

        {/* Desktop header row (hidden on mobile via CSS) */}
        <div className="desktop-grid-header" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 16px 10px', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            {(() => { const I = CAT_ICON_COMPONENT[cat]; return <I size={18} color="var(--accent-lt)"/>})()}
            <span style={{ fontSize:15, fontWeight:700 }}>{cat === 'Graphs' ? gt('tab', 'Graphs') : cat === 'Guide' ? gt('cat_guide', 'Guide') : gt('cat_' + cat.toLowerCase(), cat)}</span>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            {onCount>0 && <span className="badge badge-yellow">{onCount} {gt('b_on', 'on')}</span>}
            <span className="badge badge-green">{liveCount} {gt('b_live', 'live')}</span>
            <span className="badge badge-gray">{visible.length} {gt('b_shown', 'shown')}</span>
          </div>
        </div>

        <div className={`dash-scroll${cat === 'All' ? ' dash-all' : ''}`} style={{ flex:1, overflowY:'auto', padding:'0 12px 16px' }}>
          {cat === 'Graphs' && (
            <Suspense fallback={null}><StatsView devices={devices} energy={energy} onOpen={setOpenKey} /></Suspense>
          )}
          {cat === 'Plan' && (
            <HomePlan devices={devices} roomsMeta={roomsMeta} groupOf={getGroup} onOpen={setOpenKey} energy={energy} />
          )}
          {cat === 'Guide' && <CityGuidePage />}
          {cat === 'Media' && <MusicHub />}
          {!VIEW_CATS.includes(cat) && visible.length === 0 && (
            <div style={{ color:'var(--text3)', fontSize:13, padding:'20px 0', textAlign:'center' }}>
              {gt('no_devices', 'No devices in this category')}
            </div>
          )}
          {!VIEW_CATS.includes(cat) && <div className="device-grid" style={{
            display:'grid',
            gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))',
            gap:10,
            paddingTop:8,
          }}>
            {visible.map((d, i) => (
              <DeviceTile key={d.key} device={d} onCommand={onCommand} onOpen={setOpenKey} revealIndex={i} />
            ))}
          </div>}
          {/* "All" view = the customisable home view: sections render in the
              order saved by the Edit Home View sheet (HomeEditor), switched-off
              ones are skipped. Device categories are sections too, so they can
              be reordered among the widgets; with a custom grid layout active
              they collapse into that one grid, placed where the first category is. */}
          {cat === 'All' && (() => {
            let gridPlaced = false
            const renderSection = (id) => {
              switch (id) {
                case 'hero':      return <HomeHero energy={resolvedEnergy} onCount={onCount} liveCount={liveCount} />
                case 'scenes':    return <ScenesSection scenes={scenes} runScene={runScene} reloadScenes={reloadScenes} devices={devices} />
                case 'energy':    return energy ? (<div className="card" style={{
              margin:'8px 0 12px',
              borderRadius:'var(--radius-lg)', overflow:'hidden',
            }}>
              <div
                onClick={toggleEnergy}
                title={energyHidden ? 'Show energy module' : 'Hide energy module'}
                style={{ display:'flex', alignItems:'center', gap:8, cursor:'pointer', userSelect:'none',
                         padding: energyHidden ? '12px 14px' : '12px 14px 8px' }}
              >
                <GridPowerIcon size={15} color="var(--orange)" />
                <span style={{ fontSize:13, fontWeight:700 }}>{gt('energy', 'Energy')}</span>
                <span style={{
                  marginLeft:'auto', color:'var(--text3)', fontSize:11,
                  display:'inline-flex', alignItems:'center', gap:8,
                }}>
                  {!energyHidden && canMixEnergy && (
                    <EnergySourcePicker sources={energySources} onChange={changeEnergySources}
                      available={['victron', hasSolarEdge(energy) && 'solaredge', hasSolarAccelerator(energy) && 'solaraccelerator'].filter(Boolean)} />
                  )}
                  {energyHidden && <span>{gt('hidden', 'hidden')}</span>}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: energyHidden ? 'rotate(-90deg)' : 'none', transition:'transform 0.2s ease' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </span>
              </div>
              {!energyHidden && (
                <div style={{ padding:'0 12px 12px' }}>
                  <EnergyFlow energy={resolvedEnergy} evDevices={evDevices} onCommand={onCommand} energySources={energySources} />
                  {energy.relays && energy.relays.length > 0 && (
                    <div style={{ marginTop:12, background:'rgba(0,0,0,0.25)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)' }}>
                      <RelayPanel relays={energy.relays} onToggle={onToggleRelay} />
                    </div>
                  )}
                </div>
              )}
            </div>) : null
                case 'model3d':   return <HomeModel3D onOpenPlan={() => { setCat('Plan'); setRoomFilter(null) }} devices={devices} groupOf={getGroup} onOpen={setOpenKey} />
                case 'music':     return hasCustomLayout() && isWidgetPinned('widget:media') ? null : <MusicHub />
                case 'guide':     return <CityGuideCard onOpen={() => { setCat('Guide'); setRoomFilter(null) }} />
                case 'room-service': return <RoomServiceCard data={roomService} />
                case 'laundry': return <LaundryCard data={laundry} />
                case 'weather':   return <WeatherForecast />
                case 'doorbells': return <YaleDoorbells devices={devices} />
                case 'system':    return <SystemMetrics devices={devices} />
                case 'mcu':       return <MicrocontrollerIndex devices={devices} />
                case 'cameras':   return <Cameras />
                case 'favs':      return favDevices.length > 0 ? renderTileSection('favs', gt('home_favs', 'Favourites'), StarIcon, favDevices) : null
                default: {
                  if (!id.startsWith('cat:')) return null
                  if (customLayoutActive) {
                    if (gridPlaced) return null
                    gridPlaced = true
                    return <DashboardGrid devices={devices} onCommand={onCommand} onOpen={setOpenKey} />
                  }
                  const c = id.slice(4)
                  const items = homeVisible.filter(d => getGroup(d) === c)
                  return items.length ? renderTileSection(c, gt('cat_' + c.toLowerCase(), c), CAT_ICON_COMPONENT[c], items) : null
                }
              }
            }
            return (
              <div style={{ display:'flex', flexDirection:'column', gap:14, paddingTop:4 }}>
                {homeOrder.filter(id => !homePrefs.hidden.includes(id)).map(id => {
                  const el = renderSection(id)
                  return el ? <div key={id} data-home-section={id}>{el}</div> : null
                })}
                <div style={{ display:'flex', justifyContent:'flex-end', gap:8, flexWrap:'wrap' }}>
                  {!customLayoutActive && visible.length > 0 && (
                    <button className="home-edit-btn"
                      onClick={() => { seedLayoutFromDevices(homeVisible.map(d => d.key)); setCustomLayoutActive(true) }}
                    >🎛 {gt('dash_edit_customize', 'Customize Dashboard')}</button>
                  )}
                  <button className="home-edit-btn" data-primary onClick={() => setHomeEditing(true)}>
                    ✎ {gt('home_edit_title', 'Edit Home View')}
                  </button>
                </div>
              </div>
            )
          })()}
        </div>
      </div>
      {editingRoom && (
        <RoomIconEditor room={editingRoom} current={roomsMeta[editingRoom]?.icon} onClose={() => setEditingRoom(null)}/>
      )}
      <Suspense fallback={null}>
        <DeviceModal device={openDevice} rooms={rooms} onClose={() => setOpenKey(null)} onCommand={onCommand} />
      </Suspense>
      <HomeEditor open={homeEditing} onClose={() => setHomeEditing(false)} sections={homeSections} devices={devices} />
    </div>
  )
}
