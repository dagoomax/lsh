// Clean SVG icon components — Homey-style outline, 24×24 viewBox

const s = (color = 'currentColor', size = 24) => ({
  width: size, height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
})

// Duotone set from the LSH design system: 1.5 round stroke over a soft 18%
// fill of the same colour, with a solid dot for the one focal detail. New or
// redrawn icons should use this; `s` is the older plain outline.
const duo = (color, size) => ({ ...s(color, size), strokeWidth: 1.5 })

// Somfy "my" favourite — the rounded "my" button from a Somfy remote,
// in Somfy's signature golden-yellow brand colour.
export function MyIcon({ color = '#FFCE00', size = 20 }) {
  return (
    <svg width={size * 1.6} height={size} viewBox="0 0 32 20" fill="none">
      <rect x="1" y="1" width="30" height="18" rx="9" fill="none" stroke={color} strokeWidth="1.6"/>
      <text x="16" y="14.5" textAnchor="middle" fill={color} stroke="none"
        fontFamily="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif"
        fontSize="11" fontWeight="700" letterSpacing="0.3">my</text>
    </svg>
  )
}

export function BulbIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5V16h5v-1c0-.6.2-1.1.7-1.5A5.5 5.5 0 0 0 12 3.5z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.5.4.7.9.7 1.5V16h5v-1c0-.6.2-1.1.7-1.5A5.5 5.5 0 0 0 12 3.5z"/>
      <path d="M9.5 19h5M10.5 21.5h3"/>
    </svg>
  )
}

export function CeilingLightIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M4 14a8 8 0 0 1 16 0z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M4 14a8 8 0 0 1 16 0z"/>
      <path d="M12 3v3M9 18.5h6"/>
    </svg>
  )
}

export function LedStripIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="9" width="20" height="6" rx="3"/>
      <circle cx="7"  cy="12" r="1.5" fill={color} stroke="none"/>
      <circle cx="12" cy="12" r="1.5" fill={color} stroke="none"/>
      <circle cx="17" cy="12" r="1.5" fill={color} stroke="none"/>
    </svg>
  )
}

export function WallSconceIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="9" y="2" width="6" height="3" rx="1"/>
      <path d="M12 5v2"/>
      <path d="M8 7h8c0 5-2 8-4 10H12c-2-2-4-5-4-10z"/>
      <path d="M9 21h6"/>
    </svg>
  )
}

export function ChandelierIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 2v3"/>
      <path d="M12 5c-4.5 0-7 2.5-7 6M12 5c4.5 0 7 2.5 7 6M12 5v5.5"/>
      <path d="M3.5 11h3M17.5 11h3"/>
      <path d="M5 11v-2.5M19 11v-2.5"/>
      <circle cx="12" cy="12.5" r="1.6"/>
    </svg>
  )
}

export function SpotlightIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M3 4h4M5 4v2"/>
      <circle cx="7.5" cy="8.5" r="3"/>
      <path d="M10 10.5 17 20M10.5 10 20 17"/>
    </svg>
  )
}

export function PendantLightIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 2v5"/>
      <path d="M6 13c0-3.3 2.7-6 6-6s6 2.7 6 6z"/>
      <path d="M12 16v.5"/>
      <path d="M8 18l-.7 1M16 18l.7 1M12 18.5V20"/>
    </svg>
  )
}

export function FloorLampIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M9 3h6l2 5H7l2-5z"/>
      <path d="M12 8v12"/>
      <path d="M8 20h8"/>
    </svg>
  )
}

export function DeskLampIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M4 20h8"/>
      <path d="M8 20l2-7 4.5-4.5"/>
      <circle cx="15.8" cy="7.2" r="2.6"/>
      <path d="M19 10l2 2M20 7.5h1.5"/>
    </svg>
  )
}

export function DimmerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <circle cx="12" cy="11" r="4"/>
      <path d="M12 3v2M12 17v2M4 11H2M22 11h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 16.4l-1.4 1.4M19.8 4.2l-1.4 1.4"/>
    </svg>
  )
}

export function PlugIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 22v-4"/>
      <path d="M7 6v4a5 5 0 0 0 10 0V6"/>
      <path d="M9 2v4M15 2v4"/>
    </svg>
  )
}

export function SwitchOutletIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="4" y="4" width="16" height="16" rx="5" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="4" y="4" width="16" height="16" rx="5"/>
      <circle cx="12" cy="12" r="4.8"/>
      <circle cx="10.1" cy="12" r="0.9" fill={color} stroke="none"/>
      <circle cx="13.9" cy="12" r="0.9" fill={color} stroke="none"/>
    </svg>
  )
}

export function ThermometerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M9.5 14V5a2.5 2.5 0 0 1 5 0v9a4 4 0 1 1-5 0z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M9.5 14V5a2.5 2.5 0 0 1 5 0v9a4 4 0 1 1-5 0z"/>
      <path d="M12 9v7"/>
      <circle cx="12" cy="17.1" r="1.6" fill={color} stroke="none"/>
    </svg>
  )
}

export function HumidityIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>
      <path d="M9.5 14.5a2.5 2.5 0 0 0 2 2.5"/>
    </svg>
  )
}

export function MotionIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <circle cx="12" cy="12" r="6" fill={color} fillOpacity="0.18" stroke="none"/>
      <circle cx="12" cy="12" r="2" fill={color} stroke="none"/>
      <path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5.3 5.3a9.5 9.5 0 0 0 0 13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4"/>
    </svg>
  )
}

export function PresenceIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <circle cx="12" cy="7" r="4"/>
      <path d="M5.5 21a8.5 8.5 0 0 1 13 0"/>
      <circle cx="19" cy="8" r="2"/>
    </svg>
  )
}

export function DoorIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="6" y="3" width="12" height="18" rx="2" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="6" y="3" width="12" height="18" rx="2"/>
      <path d="M3 21h18"/>
      <circle cx="15" cy="12" r="0.9" fill={color} stroke="none"/>
    </svg>
  )
}

export function LockIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="5" y="10.5" width="14" height="10" rx="3" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="5" y="10.5" width="14" height="10" rx="3"/>
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2.2"/>
    </svg>
  )
}

export function CameraIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="3" y="6.5" width="18" height="12" rx="3.5" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="3" y="6.5" width="18" height="12" rx="3.5"/>
      <circle cx="12" cy="12.5" r="3.3"/>
      <circle cx="17.2" cy="9.8" r="0.8" fill={color} stroke="none"/>
    </svg>
  )
}

export function WashingMachineIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="4" y="2.5" width="16" height="19" rx="3" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="4" y="2.5" width="16" height="19" rx="3"/>
      <path d="M4 7.5h16"/>
      <circle cx="12" cy="14.5" r="4.2"/>
      <circle cx="7.5" cy="5" r="0.8" fill={color} stroke="none"/>
    </svg>
  )
}

export function DryerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="2" width="20" height="20" rx="2"/>
      <circle cx="12" cy="13" r="5"/>
      <path d="M7 6h2M11 6h.01"/>
      <path d="M12 8v2M9 11a3 3 0 0 1 3 0"/>
    </svg>
  )
}

export function ShowerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M4 4a3 3 0 0 1 6 0v8h7a1 1 0 0 0 1-1V5"/>
      <path d="M10 12v6"/>
      <path d="M7 19h6"/>
      <circle cx="13" cy="16" r="1" fill={color} stroke="none"/>
      <circle cx="16" cy="14" r="1" fill={color} stroke="none"/>
      <circle cx="16" cy="18" r="1" fill={color} stroke="none"/>
      <circle cx="19" cy="16" r="1" fill={color} stroke="none"/>
    </svg>
  )
}

export function ThermostatIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <circle cx="12" cy="12" r="8.5" fill={color} fillOpacity="0.18" stroke="none"/>
      <circle cx="12" cy="12" r="8.5"/>
      <path d="M12 12l3-3.2M12 5.8v1"/>
      <circle cx="12" cy="12" r="1.2" fill={color} stroke="none"/>
    </svg>
  )
}

export function ValveIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M2 12h20"/>
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 4v4M12 16v4M10 6l-2-2M14 6l2-2"/>
    </svg>
  )
}

export function RemoteIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="7" y="2" width="10" height="20" rx="5"/>
      <circle cx="12" cy="8"  r="1.5" fill={color} stroke="none"/>
      <circle cx="12" cy="13" r="1"   fill={color} stroke="none"/>
      <path d="M10 17h4" strokeWidth="1.5"/>
    </svg>
  )
}

export function ShelfIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="3"  width="20" height="3" rx="1"/>
      <rect x="2" y="11" width="20" height="3" rx="1"/>
      <rect x="2" y="19" width="20" height="2" rx="1"/>
      <path d="M7 6v5M17 6v5M12 14v5"/>
    </svg>
  )
}

export function PhoneIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="5" y="2" width="14" height="20" rx="3"/>
      <path d="M12 18h.01"/>
      <path d="M9 6h6"/>
    </svg>
  )
}

export function GardenIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 22V12"/>
      <path d="M12 12C12 12 7 10 5 6c3 0 5.5 1 7 4"/>
      <path d="M12 12c0 0 5-2 7-6-3 0-5.5 1-7 4"/>
      <path d="M12 16c0 0-4-1-5-4 2.5 0 4 1 5 2.5"/>
    </svg>
  )
}

export function SecurityIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M12 2.8l7 2.7v6c0 4.5-3 8-7 9.7-4-1.7-7-5.2-7-9.7v-6l7-2.7z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M12 2.8l7 2.7v6c0 4.5-3 8-7 9.7-4-1.7-7-5.2-7-9.7v-6l7-2.7z"/>
      <path d="M9 12l2.2 2.2L15.2 10"/>
    </svg>
  )
}

export function SensorIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <circle cx="12" cy="12" r="2" fill={color} stroke="none"/>
      <path d="M4.9 4.9a10 10 0 0 0 0 14.2"/>
      <path d="M19.1 4.9a10 10 0 0 1 0 14.2"/>
      <path d="M7.8 7.8a6 6 0 0 0 0 8.4"/>
      <path d="M16.2 7.8a6 6 0 0 1 0 8.4"/>
    </svg>
  )
}

export function SolarPanelIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M4 20l2-10h12l2 10z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M4 20l2-10h12l2 10z"/>
      <path d="M5 15h14M10 10l-.8 10M14 10l.8 10M12 2.5v2M5.8 4.6l1.3 1.3M18.2 4.6l-1.3 1.3"/>
    </svg>
  )
}

export function BatteryIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="3" y="7" width="16" height="10" rx="3" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="3" y="7" width="16" height="10" rx="3"/>
      <path d="M21.5 10.5v3"/>
      <rect x="5.5" y="9.5" width="7" height="5" rx="1.2" fill={color} stroke="none"/>
    </svg>
  )
}

export function GridPowerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8z"/>
    </svg>
  )
}

export function SignalIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M2 20h20"/>
      <path d="M5 18v-3M9 18v-6M13 18v-9M17 18v-12M21 18v-15"/>
    </svg>
  )
}

export function PowerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0"/>
      <path d="M12 2v10"/>
    </svg>
  )
}

export function HomeIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M5.5 9.5V20h13V9.5L12 4z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M3.5 11 12 3.5l8.5 7.5M5.5 9.5V20h13V9.5M10 20v-5h4v5"/>
    </svg>
  )
}

// ── Energy-flow icons ────────────────────────────────────────────────────────

export function SunIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <circle cx="12" cy="12" r="4" fill={color} fillOpacity="0.18" stroke="none"/>
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>
    </svg>
  )
}

export function MoonIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>
    </svg>
  )
}

export function MonitorIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="3" width="20" height="14" rx="2"/>
      <path d="M8 21h8M12 17v4"/>
    </svg>
  )
}

// Paging (room-to-room intercom) — broadcasting audio to another room's
// device, distinct from PhoneIcon's SIP-doorbell "dial a call" meaning.
export function BroadcastIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M2 16.1a5 5 0 0 1 3.9 3.9M2 12.05A9 9 0 0 1 9.95 20M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/>
      <circle cx="2" cy="20" r="1" fill={color} stroke="none"/>
    </svg>
  )
}

export function WindIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M3 8h10.5a2.5 2.5 0 1 0-2.5-2.5"/>
      <path d="M3 12h14.5a2.5 2.5 0 1 1-2.5 2.5"/>
      <path d="M3 16h8.5a2 2 0 1 1-2 2"/>
    </svg>
  )
}

export function PylonIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 3 7.5 21M12 3l4.5 18"/>
      <path d="M4.5 8.5h15"/>
      <path d="M7 14.5h10"/>
      {/* lattice cross-bracing between the two crossbars, plus insulator studs
          where the transmission wires would attach */}
      <path d="M8.7 8.5 12 11.2l3.3-2.7M9.6 14.5 12 16.3l2.4-1.8" strokeWidth="1.3"/>
      <path d="m9.1 14.5 7.4 6.5M14.9 14.5 7.5 21"/>
      <circle cx="7" cy="8.5" r="0.6" fill={color} stroke="none"/>
      <circle cx="17" cy="8.5" r="0.6" fill={color} stroke="none"/>
      <circle cx="12" cy="3" r="0.6" fill={color} stroke="none"/>
    </svg>
  )
}

export function BatteryCellIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="7.5" y="4.5" width="9" height="17" rx="2.2"/>
      <path d="M10 2h4"/>
      {/* faint gauge ticks suggesting cell segments, plus a soft fill behind
          the bolt so the icon reads with more weight at larger sizes */}
      <path d="M7.5 9.2h9M7.5 13h9M7.5 16.8h9" strokeWidth="1" opacity="0.5"/>
      <path d="m12.9 9.5-2.4 3.2h3l-2.4 3.2" fill={color} fillOpacity="0.16"/>
    </svg>
  )
}

export function BoltIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" fill={color} stroke="none"/>
    </svg>
  )
}

export function CoinIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round">
      <ellipse cx="12" cy="7" rx="7" ry="3"/>
      <path d="M5 7v5c0 1.66 3.13 3 7 3s7-1.34 7-3V7"/>
      <path d="M5 12v5c0 1.66 3.13 3 7 3s7-1.34 7-3v-5"/>
    </svg>
  )
}

export function CarIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M4 16V11.5l2-4.5h12l2 4.5V16"/>
      <path d="M4 16a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1M18 16a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1"/>
      <path d="M4 13.5h16"/>
      <circle cx="7.5" cy="16" r="1.5"/>
      <circle cx="16.5" cy="16" r="1.5"/>
    </svg>
  )
}

// Boxy 4x4 SUV silhouette (upright grille, flat panels, roof rack, rear spare
// wheel) — used for EV-charger nodes since a G-Wagen-style profile reads more
// distinctly than a generic sedan at small sizes.
export function GWagenIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      {/* roof rack */}
      <path d="M6.5 6h9"/>
      <path d="M7 6v-.8M11 6v-.8M15 6v-.8"/>
      {/* upright boxy cabin + hood */}
      <path d="M4.5 16V9.2a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1V16"/>
      <path d="M4.5 11h13"/>
      {/* flat windshield / pillar */}
      <path d="M6.2 8.2 7 11M15 11l.8-2.8"/>
      {/* body skirt */}
      <path d="M3.3 16h1.2M16.5 16h4.2"/>
      <path d="M4.5 13.2h13"/>
      {/* round headlamp */}
      <circle cx="6" cy="9.6" r="0.6" fill={color} stroke="none"/>
      {/* wheels */}
      <circle cx="8" cy="16.5" r="1.8"/>
      <circle cx="16" cy="16.5" r="1.8"/>
      {/* rear-mounted spare wheel */}
      <circle cx="19.3" cy="13.4" r="1.4"/>
    </svg>
  )
}

export function TerminalIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="M6 9l4 3-4 3"/>
      <path d="M12 15h6"/>
    </svg>
  )
}

export function RouterIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/>
      <circle cx="12" cy="19.5" r="1.3" fill={color} stroke="none"/>
    </svg>
  )
}

export function InverterIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="6" width="20" height="12" rx="3"/>
      <path d="M7 12h2l2-3 2 6 2-3h2"/>
    </svg>
  )
}

export function RelayIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <circle cx="12" cy="12" r="3"/>
      <path d="M3 12h6M15 12h6"/>
      <path d="M12 4v4M12 16v4"/>
    </svg>
  )
}

export function ShutterIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="6" y="4" width="12" height="13" fill={color} fillOpacity="0.18" stroke="none"/>
      <path d="M4 4h16M6 4v13h12V4M6 8.3h12M6 12.6h12M12 17v2.5"/>
      <circle cx="12" cy="21" r="0.9" fill={color} stroke="none"/>
    </svg>
  )
}

export function PoolIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M2 12c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0"/>
      <path d="M2 17c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0 3 2 4.5 0"/>
      <path d="M9 5l1.5 3M15 5l-1.5 3"/>
      <path d="M7.5 8h9"/>
    </svg>
  )
}

export function AirCondIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="6" width="20" height="8" rx="3"/>
      <path d="M6 14v2M10 14v3M14 14v2M18 14v3"/>
      <path d="M7 9h10"/>
      <circle cx="17" cy="9" r="1" fill={color} stroke="none"/>
    </svg>
  )
}

export function FibaroIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <circle cx="12" cy="12" r="9"/>
      <path d="M9 8h6M9 12h4M9 16h5"/>
    </svg>
  )
}

export function DenonIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2" y="7" width="20" height="10" rx="2"/>
      <circle cx="7"  cy="12" r="2"/>
      <circle cx="7"  cy="12" r="0.8" fill={color} stroke="none"/>
      <path d="M12 9.5h6M12 12h6M12 14.5h4"/>
    </svg>
  )
}

export function SpeakerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="6" y="3" width="12" height="18" rx="3" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="6" y="3" width="12" height="18" rx="3"/>
      <circle cx="12" cy="15" r="3.2"/>
      <circle cx="12" cy="7.5" r="1.2" fill={color} stroke="none"/>
    </svg>
  )
}

export function SuplaIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 3a9 9 0 100 18A9 9 0 0012 3z" strokeWidth="1.5"/>
      <path d="M8.5 12h7M12 8.5v7" strokeLinecap="round" strokeWidth="2"/>
    </svg>
  )
}

export function ArduinoIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="4" y="7" width="16" height="10" rx="2"/>
      <path d="M4 10H2M4 14H2M20 10h2M20 14h2" strokeLinecap="round"/>
      <path d="M9 12h2M13 12h2" strokeLinecap="round"/>
      <circle cx="8" cy="12" r="1.2" fill={color} stroke="none"/>
    </svg>
  )
}

// ── Icon resolver ─────────────────────────────────────────────────────────────
const LABEL_MAP = {
  kinkiet:               WallSconceIcon,
  ledy:                  LedStripIcon,
  ubikacja:              ShowerIcon,
  korytarz:              DoorIcon,
  entrance:              DoorIcon,
  wejście:               DoorIcon,
  edison:                BulbIcon,
  huebloom:              BulbIcon,
  'pólka':               ShelfIcon,
  pralka:                WashingMachineIcon,
  suszarka:              DryerIcon,
  żyrandol:              CeilingLightIcon,
  'zawórlidl':           ValveIcon,
  'cam 360':             CameraIcon,
  'ikea vindstyrka':     SensorIcon,
  'ikea motion sensor':  MotionIcon,
  'ikea remote control': RemoteIcon,
  'ikea dimmer switch':  DimmerIcon,
  'ikea bulb e27 ws 1':  BulbIcon,
  'bilresa dual button': RemoteIcon,
  'popp thermostat':     ThermostatIcon,
  'http temperature':    ThermometerIcon,
  'http switch':         SwitchOutletIcon,
  'solar charger':       SolarPanelIcon,
  'multi/quattro':       InverterIcon,
  battery:               BatteryIcon,
  iphone:                PhoneIcon,
  'ipad pro':            PhoneIcon,
  ogródek:               GardenIcon,
  komórka:               PhoneIcon,
  'czujnik ruchu':       MotionIcon,
  'okno rgbw':           LedStripIcon,
  fdsegr:                SwitchOutletIcon,
}

const TYPE_MAP = {
  vebus:        InverterIcon,
  battery:      BatteryIcon,
  solarcharger: SolarPanelIcon,
  smartthings:  HomeIcon,
  homeassistant: HomeIcon,
  fibaro:       FibaroIcon,
  bayrol:       PoolIcon,
  somfy:        ShutterIcon,
  auxair:       AirCondIcon,
  daikin:       AirCondIcon,
  gree:         AirCondIcon,
  midea:        AirCondIcon,
  melcloud:     AirCondIcon,
  emodule:      ThermostatIcon,
  sensibo:      AirCondIcon,
  sonos:        SpeakerIcon,
  radio:        SpeakerIcon,
  spotify:      SpeakerIcon,
  applemusic:   SpeakerIcon,
  announce:     SpeakerIcon,
  music:        SpeakerIcon,
  sinum:        ThermostatIcon,
  vclu:         RelayIcon,
  denon:        DenonIcon,
  lgwebos:      MonitorIcon,
  ezviz:        CameraIcon,
  arduino:      ArduinoIcon,
  suppla:       SuplaIcon,
  smarttub:     SpaIcon,
  zway:         ZWaveIcon,
  zwaveJs:      ZWaveIcon,
  wirenboard:   DinRailIcon,
  dreame:       RobotVacuumIcon,
  roborock:     RobotVacuumIcon,
  karcher:      RobotVacuumIcon,
  landroid:     LawnmowerIcon,
  esphome:      ChipIcon,
  shelly:       PlugIcon,
  knx:          KnxBusIcon,
  loxone:       LoxoneIcon,
  lgthinq:      LgAppliianceIcon,
  homeconnect:  OvenIcon,
  miele:        OvenIcon,
  mc6:          ThermostatIcon,
  broadlink:    RemoteIcon,
  boneio:       DinRailIcon,
  waveshare:    RelayOutputIcon,
  homey:        HomeIcon,
  dirigera:     BulbIcon,
  tradfri:      BulbIcon,
}

function readingIcon(r = {}) {
  if (r.motion || r.presence)               return MotionIcon
  if (r.lock != null)                       return LockIcon
  if (r.contact != null)                    return DoorIcon
  if (r.temperature || r.humidity)          return ThermometerIcon
  if (r.level != null || r.colorTemperature != null) return BulbIcon
  if (r.switch != null)                     return SwitchOutletIcon
  return null
}


// ── Individual device icons (stroke style matches the set above) ────────────

export function SpaIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18v4a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-4z"/>
      <path d="M6 12v-1a2 2 0 0 1 4 0v1M14 12v-1a2 2 0 0 1 4 0v1"/>
      <path d="M7 8c0-1 .8-1.4.8-2.4S7 4.3 7 3.5M11 8c0-1 .8-1.4.8-2.4S11 4.3 11 3.5M15 8c0-1 .8-1.4.8-2.4S15 4.3 15 3.5"/>
    </svg>
  )
}

export function ZWaveIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M8 9h8l-8 6h8"/>
    </svg>
  )
}

export function DinRailIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2"/>
      <path d="M8 8v8M12 8v8M16 8v8"/>
      <path d="M4 12h2M18 12h2"/>
    </svg>
  )
}

export function RobotVacuumIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <circle cx="12" cy="12" r="9" fill={color} fillOpacity="0.18" stroke="none"/>
      <circle cx="12" cy="12" r="9"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 3v2.5"/>
      <circle cx="12" cy="12" r="0.9" fill={color} stroke="none"/>
    </svg>
  )
}

export function LawnmowerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="12" height="6" rx="2"/>
      <circle cx="6.5" cy="19.5" r="1.8"/>
      <circle cx="13.5" cy="19.5" r="1.8"/>
      <path d="M12 11V6l5-2.5"/>
    </svg>
  )
}

export function ChipIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7" y="7" width="10" height="10" rx="1.5"/>
      <path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/>
    </svg>
  )
}

export function KnxBusIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h18"/>
      <circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/>
      <path d="M7 10V6h4M17 14v4h-4"/>
    </svg>
  )
}

export function LoxoneIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2.5"/>
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" fill={color} stroke="none"/>
    </svg>
  )
}

export function LgAppliianceIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9"/>
      <path d="M9 8v8h4M15 8a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2"/>
    </svg>
  )
}

export function ShieldIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6l7-3z"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>
  )
}

export function RelayOutputIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
      <path d="M7 12h3M14 8.5L10 12M16 12h1"/>
      <path d="M14 5l1.5 2.5L14 10"/>
    </svg>
  )
}

// ── Home appliances (Home Connect / Miele / LG ThinQ) ────────────────────────

export function DishwasherIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="4" y="3" width="16" height="18" rx="2"/>
      <path d="M4 8h16"/>
      <circle cx="7" cy="5.5" r="0.9" fill={color} stroke="none"/>
      <path d="M16 5.5h2"/>
      <circle cx="12" cy="14.5" r="3.5"/>
      <path d="M12 11v7M8.5 14.5h7"/>
    </svg>
  )
}

export function OvenIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="4" y="3" width="16" height="18" rx="2"/>
      <path d="M4 8h16"/>
      <circle cx="7" cy="5.5" r="0.9" fill={color} stroke="none"/>
      <circle cx="10.5" cy="5.5" r="0.9" fill={color} stroke="none"/>
      <path d="M16 5.5h2"/>
      <rect x="7" y="11" width="10" height="7" rx="1"/>
      <path d="M9 13h6"/>
    </svg>
  )
}

export function CoffeeMakerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M5 3h14v4H5z"/>
      <path d="M9 7v2M15 7v2"/>
      <path d="M8 12h8v4a4 4 0 0 1-8 0v-4z"/>
      <path d="M16 12h2a2 2 0 0 1 0 4h-2"/>
      <path d="M5 21h14"/>
    </svg>
  )
}

export function FridgeIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...duo(color, size)}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" fill={color} fillOpacity="0.18" stroke="none"/>
      <rect x="6" y="2.5" width="12" height="19" rx="3"/>
      <path d="M6 9.5h12M9 6v1.5M9 12.5v2.5"/>
    </svg>
  )
}

export function HoodIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M10 3h4v5h-4z"/>
      <path d="M4 12l6-4h4l6 4z"/>
      <path d="M4 12h16v3H4z"/>
      <path d="M8 18v.5M12 18v2M16 18v.5"/>
    </svg>
  )
}

export function HobIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="2.5"/>
      <circle cx="15.5" cy="8.5" r="2"/>
      <circle cx="8.5" cy="15.5" r="2"/>
      <circle cx="15.5" cy="15.5" r="2.5"/>
    </svg>
  )
}

export function WineCoolerIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="5" y="2.5" width="14" height="19" rx="2"/>
      <path d="M5 7h14M5 11.5h14M5 16h14"/>
      <circle cx="9" cy="9.2" r="0.9" fill={color} stroke="none"/>
      <circle cx="12" cy="9.2" r="0.9" fill={color} stroke="none"/>
      <circle cx="9" cy="13.7" r="0.9" fill={color} stroke="none"/>
      <circle cx="15" cy="13.7" r="0.9" fill={color} stroke="none"/>
    </svg>
  )
}

export function MicrowaveIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="2.5" y="6" width="19" height="12" rx="2"/>
      <rect x="5.5" y="9" width="9" height="6" rx="1"/>
      <path d="M17.5 9v2M17.5 14h.01"/>
    </svg>
  )
}

// keyword → icon for appliance platforms; matches EN/PL/DE label fragments
const APPLIANCE_MATCHERS = [
  [/dishwash|zmywark|geschirr|spül/i,                DishwasherIcon],
  [/washer.?dryer|pralko.?susz/i,                    WashingMachineIcon],
  [/wash|pralk|wasch/i,                              WashingMachineIcon],
  [/dry|susz|trockner/i,                             DryerIcon],
  [/microwave|mikrofal|mikrowelle/i,                 MicrowaveIcon],
  [/oven|piekarnik|backofen|steam/i,                 OvenIcon],
  [/coffee|espresso|ekspres|kaffee/i,                CoffeeMakerIcon],
  [/wine|wino|wein/i,                                WineCoolerIcon],
  [/fridge|freez|refriger|lodówk|lodowk|zamrażar|kühl|cool/i, FridgeIcon],
  [/hood|okap|dunst/i,                               HoodIcon],
  [/hob|płyt|plyt|induction|kochfeld/i,              HobIcon],
  [/robot|vacuum|odkurzacz|saug/i,                   RobotVacuumIcon],
  [/mow|lawn|kosiark|landroid|kress|landxcape/i,     LawnmowerIcon],
]

function applianceIcon(label = '') {
  for (const [re, Icon] of APPLIANCE_MATCHERS) if (re.test(label)) return Icon
  return null
}

export function VenetianIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="3" width="16" height="18" rx="1.5"/>
      <path d="M4 7h16M4 11h16M4 15h16"/>
      <circle cx="12" cy="18.2" r="1" fill={color} stroke="none"/>
    </svg>
  )
}

export function AwningIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18"/>
      <path d="M3 6l2 6h14l2-6"/>
      <path d="M5 12v6M19 12v6"/>
      <path d="M8 12c0 1.2 1 2 2 2s2-.8 2-2c0 1.2 1 2 2 2s2-.8 2-2"/>
    </svg>
  )
}

// Named SVG icons pickable as a device icon (stored as customIcon "svg:<name>").
// Keys are persisted in device overrides — never rename, only add.
export const NAMED_ICONS = {
  bulb: BulbIcon,
  ceiling: CeilingLightIcon,
  pendant: PendantLightIcon,
  chandelier: ChandelierIcon,
  spot: SpotlightIcon,
  led: LedStripIcon,
  sconce: WallSconceIcon,
  'floor-lamp': FloorLampIcon,
  'desk-lamp': DeskLampIcon,
  dimmer: DimmerIcon,
  lawnmower: LawnmowerIcon,
  'robot-vacuum': RobotVacuumIcon,
}

export function resolveIcon(device) {
  // User-chosen override (set via the dashboard edit panel): either a named
  // SVG icon ("svg:<name>") or an emoji
  if (device.customIcon) {
    if (device.customIcon.startsWith('svg:')) {
      return NAMED_ICONS[device.customIcon.slice(4)] || HomeIcon
    }
    const emoji = device.customIcon
    const EmojiIcon = ({ size = 24 }) => (
      <span style={{ fontSize: Math.round(size * 0.86), lineHeight: 1, display: 'inline-block' }}>{emoji}</span>
    )
    return EmojiIcon
  }

  const custom = LABEL_MAP[device.label?.toLowerCase()]
  if (custom) return custom

  // Per-device specifics — kind and role, not just integration type
  if (device.type === 'heatingcurve') return ThermometerIcon
  if (device.type === 'ezviz' && device.kind === 'smart plug') return SwitchOutletIcon
  if (device.type === 'satel') {
    const key = device.key || ''
    if (key.includes('/partition/')) return ShieldIcon
    if (key.includes('/output/'))    return RelayOutputIcon
    const hk = device.homekit || []
    if (hk.includes('motion'))  return MotionIcon
    if (hk.includes('contact')) return DoorIcon
    return SensorIcon
  }
  if (device.type === 'somfy') {
    // TaHoma lights / on-off modules register with a 'light' capability
    if ((device.sensors || []).some((s) => s.capabilityId === 'light')) return BulbIcon
    const l = (device.label || '').toLowerCase()
    if (/żaluzj|zaluzj|venetian|blind/.test(l))       return VenetianIcon
    if (/żagiel|zagiel|awning|screen|markiz/.test(l)) return AwningIcon
    return ShutterIcon
  }
  // appliance platforms: pick the icon from what the appliance is
  if (device.type === 'homeconnect' || device.type === 'miele' || device.type === 'lgthinq') {
    const a = applianceIcon(device.label)
    if (a) return a
  }

  return TYPE_MAP[device.type]
      || readingIcon(device.readings)
      || HomeIcon
}

export function ChartIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18"/><path d="m7 14 4-5 3 3 5-7"/>
    </svg>
  )
}

export function PlanIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <path d="M3 12h8M11 3v9M11 12v9M16 12v4M11 16h10"/>
    </svg>
  )
}

// PTZ joystick chevron — rotate via the `style` prop for the other 3 directions.
export function ChevronIcon({ color = 'currentColor', size = 24, style }) {
  return (
    <svg {...s(color, size)} style={style}>
      <path d="M6 15l6-6 6 6"/>
    </svg>
  )
}

export function PlusIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 5v14M5 12h14"/>
    </svg>
  )
}

export function MinusIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M5 12h14"/>
    </svg>
  )
}

export function ExpandIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>
    </svg>
  )
}

export function CollapseIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>
    </svg>
  )
}

// ── Weather condition icons — same outline style as everything else, swapped
// in for the emoji the server sends (see weatherIcons.js) rather than
// rendering the raw emoji glyph. ──────────────────────────────────────────
// The cloud/rain/storm/snow/fog icons below are wrapped in a normalizing
// `translate → scale → translate` group so every one of them fills the same
// ~19.4-unit footprint SunIcon originally had (18 since the duotone redraw; measured from each path's actual bounding
// box, not eyeballed) — before this, CloudSun/Snowflake read visibly smaller
// and CloudRain/CloudLightning/CloudFog visibly larger/taller than the sun
// at the same `size`, since their raw path art didn't share a common scale.
export function CloudIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(1.006) translate(-11.56,-11.38)">
        <path d="M6.5 19a4.5 4.5 0 0 1-.5-8.98A5.5 5.5 0 0 1 16.9 8.5 4 4 0 0 1 17.5 16.5v0M6.5 19h11a3.5 3.5 0 0 0 0-7"/>
      </g>
    </svg>
  )
}

export function CloudSunIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(1.162) translate(-12.65,-11.5)">
        <path d="M9.5 6.5V4M5.7 8.2 4.3 6.8M15.3 8.2l1.4-1.4"/>
        <circle cx="9.5" cy="10.5" r="3" fill={color} fillOpacity="0.16"/>
        <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-4.4-2.9"/>
      </g>
    </svg>
  )
}

export function CloudRainIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(0.935) translate(-11.56,-11.13)">
        <path d="M6.5 16a4.5 4.5 0 0 1-.5-8.98A5.5 5.5 0 0 1 16.9 5.5 4 4 0 0 1 17.5 13.5v0M6.5 16h11a3.5 3.5 0 0 0 0-7"/>
        <path d="M9 19.5 8 21.5M13 19.5l-1 2M17 19.5l-1 2"/>
      </g>
    </svg>
  )
}

export function CloudLightningIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(0.872) translate(-11.56,-10.88)">
        <path d="M6.5 15a4.5 4.5 0 0 1-.5-8.98A5.5 5.5 0 0 1 16.9 4.5 4 4 0 0 1 17.5 12.5v0M6.5 15h11a3.5 3.5 0 0 0 0-7"/>
        <path d="M12.5 14 10 18.5h3L11 22" fill={color} fillOpacity="0.12"/>
      </g>
    </svg>
  )
}

export function SnowflakeIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(1.021) translate(-12,-12)">
        <path d="M12 2.5v19M4.4 6.75l15.2 10.5M4.4 17.25l15.2-10.5"/>
        <path d="M12 2.5 9.8 4.7M12 2.5l2.2 2.2M12 21.5l-2.2-2.2M12 21.5l2.2-2.2"/>
        {/* small crystal tips for a touch more polish than plain line-ends */}
        <circle cx="12" cy="2.5" r="0.9" fill={color} stroke="none"/>
        <circle cx="4.4" cy="6.75" r="0.9" fill={color} stroke="none"/>
        <circle cx="19.6" cy="6.75" r="0.9" fill={color} stroke="none"/>
        <circle cx="4.4" cy="17.25" r="0.9" fill={color} stroke="none"/>
        <circle cx="19.6" cy="17.25" r="0.9" fill={color} stroke="none"/>
        <circle cx="12" cy="21.5" r="0.9" fill={color} stroke="none"/>
      </g>
    </svg>
  )
}

export function CloudFogIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <g transform="translate(12,12) scale(0.886) translate(-12,-11.05)">
        <path d="M7 12.5a4 4 0 0 1 0-8 4.9 4.9 0 0 1 9.2-1.8A3.5 3.5 0 0 1 16 10"/>
        <path d="M4.5 15h15M3 18.5h18M6 22h12"/>
      </g>
    </svg>
  )
}

// Precipitation-chance marker for the forecast strip — line-art to match
// every other weather glyph, instead of a dropped-in emoji.
export function DropletIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)} fill={color} fillOpacity="0.15">
      <path d="M12 3c-4.2 5.6-6.2 8.9-6.2 11.7a6.2 6.2 0 0 0 12.4 0C18.2 11.9 16.2 8.6 12 3Z"/>
    </svg>
  )
}

// "Keep" — exempt something (a paging voice message) from auto-expiry.
// `filled` renders it solid for the already-kept state.
export function StarIcon({ color = 'currentColor', size = 24, filled = false }) {
  return (
    <svg {...s(color, size)} fill={filled ? color : 'none'}>
      <path d="M12 3.5 14.6 9l6 .87-4.3 4.2 1 6-5.3-2.8-5.3 2.8 1-6-4.3-4.2 6-.87Z" strokeLinejoin="round"/>
    </svg>
  )
}

export function MicIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <rect x="9" y="2" width="6" height="12" rx="3"/>
      <path d="M5 10.5a7 7 0 0 0 14 0M12 17.5V22M8.5 22h7"/>
    </svg>
  )
}

// A generic 4-point sparkle — the common "AI feature" motif used across many
// products' UIs, not a reproduction of Anthropic's own Claude wordmark/star
// (that's a specific trademarked asset, not something to recreate from
// memory). Marks the embedded Claude Code chat as "this talks to an AI",
// filled rather than outlined so it reads as a mark, not a line icon.
export function SparkIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z" fill={color}/>
    </svg>
  )
}

// city guide (onboarding) — a map pin
export function MapPinIcon({ color = 'currentColor', size = 24 }) {
  return (
    <svg {...s(color, size)}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/>
      <circle cx="12" cy="9.5" r="2.6"/>
    </svg>
  )
}

export const CAT_ICON_COMPONENT = {
  All:      HomeIcon,
  Victron:  GridPowerIcon,
  Lighting: BulbIcon,
  Switches: SwitchOutletIcon,
  Blinds:   ShutterIcon,
  Climate:  ThermometerIcon,
  Media:    SpeakerIcon,
  Security: SecurityIcon,
  Sensors:  SensorIcon,
  Other:    RouterIcon,
  Plan:     PlanIcon,
  Graphs:   ChartIcon,
  Guide:    MapPinIcon,
}
