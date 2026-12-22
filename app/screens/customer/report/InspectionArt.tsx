import type { JSX } from 'react';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme';
import type { InspectionArt as ArtKind } from '@/types';

/**
 * Stylised "camera evidence" illustrations. In production these are the mechanic's
 * real photos/videos; here they keep the demo self-contained and offline-safe.
 */

const STEEL = '#4A4946';
const STEEL_HI = '#75736D';
const DARK = colors.ink;

// Marker colours drawn over the picture. Brighter than the text colours because they sit on black.
const C = { danger: '#FF5A4A', caution: '#FFB53D', mint: '#5FD08F', ink: colors.inverse };

function Backdrop() {
  return <Rect width="320" height="200" fill={DARK} />;
}

function Brake() {
  const holes = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return { x: 128 + Math.cos(a) * 50, y: 100 + Math.sin(a) * 50 };
  });
  const lugs = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return { x: 128 + Math.cos(a) * 15, y: 100 + Math.sin(a) * 15 };
  });
  return (
    <>
      <Backdrop />
      <Defs>
        <LinearGradient id="rotor" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#8B8982" />
          <Stop offset="1" stopColor="#45443F" />
        </LinearGradient>
      </Defs>
      <Circle cx="128" cy="100" r="74" fill="url(#rotor)" stroke={STEEL_HI} strokeWidth="2" />
      <Circle cx="128" cy="100" r="62" fill="none" stroke="#33322F" strokeWidth="1.2" strokeDasharray="3 5" />
      {holes.map((h, i) => (
        <Circle key={i} cx={h.x} cy={h.y} r="3.4" fill={DARK} />
      ))}
      <Circle cx="128" cy="100" r="28" fill="#2B2A28" stroke={STEEL_HI} strokeWidth="1.5" />
      {lugs.map((l, i) => (
        <Circle key={i} cx={l.x} cy={l.y} r="3.8" fill={STEEL_HI} />
      ))}
      {/* caliper */}
      <Rect x="170" y="48" width="44" height="104" rx="16" fill="#7A2430" stroke="#A83242" strokeWidth="1.5" />
      <Rect x="180" y="62" width="24" height="76" rx="8" fill="#5E1B25" />
      {/* worn pad inset */}
      <Rect x="232" y="56" width="74" height="88" rx="12" fill="#262523" stroke={C.danger} strokeWidth="1.4" />
      <Rect x="244" y="70" width="12" height="60" rx="2" fill={STEEL_HI} />
      <Rect x="256" y="70" width="40" height="60" rx="3" fill="none" stroke="#8B8982" strokeWidth="1" strokeDasharray="3 3" />
      <Rect x="256" y="70" width="7" height="60" rx="1.5" fill={C.danger} />
      <Line x1="256" y1="138" x2="263" y2="138" stroke={C.danger} strokeWidth="1.5" />
      <Line x1="256" y1="62" x2="296" y2="62" stroke="#8B8982" strokeWidth="1" />
      <Circle cx="192" cy="100" r="58" fill="none" stroke={C.danger} strokeWidth="1.5" strokeDasharray="4 6" opacity={0.7} />
    </>
  );
}

function Leak() {
  return (
    <>
      <Backdrop />
      {/* engine block silhouette */}
      <Rect x="18" y="18" width="150" height="80" rx="12" fill={STEEL} stroke={STEEL_HI} strokeWidth="1.5" />
      <Rect x="34" y="32" width="118" height="12" rx="4" fill="#3A3936" />
      <Rect x="34" y="52" width="118" height="12" rx="4" fill="#3A3936" />
      {/* radiator */}
      <Rect x="226" y="14" width="80" height="96" rx="8" fill="#363532" stroke={STEEL_HI} strokeWidth="1.5" />
      {Array.from({ length: 9 }, (_, i) => (
        <Line key={i} x1={234 + i * 8} y1="22" x2={234 + i * 8} y2="102" stroke="#55534E" strokeWidth="2" />
      ))}
      {/* hose */}
      <Path d="M150 92 C 190 150, 220 140, 248 106" fill="none" stroke="#55534E" strokeWidth="16" strokeLinecap="round" />
      <Path d="M150 92 C 190 150, 220 140, 248 106" fill="none" stroke="#8B8982" strokeWidth="5" strokeLinecap="round" opacity={0.6} />
      {/* clamp */}
      <Rect x="226" y="112" width="16" height="22" rx="3" fill={C.caution} transform="rotate(-38 234 123)" />
      <Circle cx="234" cy="123" r="24" fill="none" stroke={C.caution} strokeWidth="1.5" strokeDasharray="4 5" />
      {/* drops */}
      <Path d="M232 142 C 228 150, 228 154, 232 156 C 236 154, 236 150, 232 142 Z" fill="#2EC4B6" />
      <Path d="M236 162 C 233 168, 233 171, 236 172.5 C 239 171, 239 168, 236 162 Z" fill="#2EC4B6" opacity={0.8} />
      <Ellipse cx="236" cy="186" rx="38" ry="7" fill="#2EC4B6" opacity={0.35} />
      <Ellipse cx="236" cy="186" rx="18" ry="3.5" fill="#2EC4B6" opacity={0.55} />
    </>
  );
}

function Tire() {
  const grooves = [78, 128, 178, 228];
  return (
    <>
      <Backdrop />
      {/* tread block */}
      <Rect x="30" y="70" width="260" height="92" rx="20" fill="#363532" stroke="#75736D" strokeWidth="1.5" />
      {grooves.map((x) => (
        <Rect key={x} x={x} y="70" width="14" height="92" fill={DARK} />
      ))}
      {/* worn inner edge */}
      <Rect x="30" y="70" width="48" height="92" rx="20" fill={C.caution} opacity={0.16} />
      <Path d="M30 84 L 78 96" stroke={C.caution} strokeWidth="2" />
      {/* wear profile */}
      <Path d="M36 56 C 80 62, 120 46, 170 44 S 260 42, 284 44" fill="none" stroke={C.caution} strokeWidth="2" strokeDasharray="5 4" />
      <Path d="M36 44 L 284 44" fill="none" stroke="#8B8982" strokeWidth="1" />
      {/* depth probe */}
      <Line x1="135" y1="18" x2="135" y2="96" stroke={C.ink} strokeWidth="2" />
      <Rect x="118" y="8" width="34" height="14" rx="4" fill={C.caution} />
      <Circle cx="135" cy="96" r="3" fill={C.caution} />
      <Line x1="128" y1="70" x2="142" y2="70" stroke={C.ink} strokeWidth="1" />
    </>
  );
}

function Battery() {
  return (
    <>
      <Backdrop />
      <Rect x="86" y="52" width="148" height="104" rx="12" fill="#363532" stroke="#75736D" strokeWidth="2" />
      <Rect x="104" y="40" width="26" height="14" rx="3" fill="#C0392B" />
      <Rect x="190" y="40" width="26" height="14" rx="3" fill={STEEL_HI} />
      <Path d="M111 26 h12 M117 20 v12" stroke={C.ink} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M197 26 h12" stroke={C.ink} strokeWidth="2.4" strokeLinecap="round" />
      {Array.from({ length: 5 }, (_, i) => (
        <Rect key={i} x={104 + i * 24} y="86" width="18" height="48" rx="4" fill={C.mint} opacity={i === 4 ? 0.35 : 0.9} />
      ))}
      <Circle cx="274" cy="104" r="26" fill="none" stroke={C.mint} strokeWidth="2" />
      <Path d="M262 104 L 271 113 L 287 95" fill="none" stroke={C.mint} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Shock() {
  let coil = 'M140 44';
  for (let i = 0; i < 9; i++) coil += ` L ${i % 2 ? 140 : 180} ${54 + i * 12}`;
  return (
    <>
      <Backdrop />
      <Circle cx="160" cy="26" r="10" fill={STEEL} stroke={STEEL_HI} strokeWidth="2" />
      <Rect x="152" y="34" width="16" height="70" rx="4" fill={STEEL_HI} />
      <Rect x="146" y="96" width="28" height="78" rx="8" fill={STEEL} stroke={STEEL_HI} strokeWidth="1.5" />
      <Path d={coil} fill="none" stroke="#A8A59D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="160" cy="184" r="10" fill={STEEL} stroke={STEEL_HI} strokeWidth="2" />
      <Circle cx="252" cy="100" r="26" fill="none" stroke={C.mint} strokeWidth="2" />
      <Path d="M240 100 L 249 109 L 265 91" fill="none" stroke={C.mint} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M40 140 C 60 120, 80 160, 100 140" fill="none" stroke={C.mint} strokeWidth="2" opacity={0.6} />
    </>
  );
}

const ART: Record<ArtKind, () => JSX.Element> = { brake: Brake, leak: Leak, tire: Tire, battery: Battery, shock: Shock };

export function InspectionArt({ kind }: { kind: ArtKind }) {
  const A = ART[kind];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">
      <A />
    </Svg>
  );
}
