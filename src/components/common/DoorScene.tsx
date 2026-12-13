// The place a player feels most themselves, drawn behind their door.
// Same units as the door (200 x 260) with 40 of margin at the sides and 20 above;
// only the margins and the corners beside the arch stay visible.

import type { ReactNode } from "react";
import type { PlaceId } from "@/data/doorProfile";

const Backdrop = ({ sky, ground, groundY = 222 }: { sky: string; ground: string; groundY?: number }) => (
  <>
    <rect x="-40" y="-20" width="280" height="290" fill={sky} />
    <rect x="-40" y={groundY} width="280" height={290 - groundY} fill={ground} />
  </>
);

const Tree = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) => (
  <g>
    <rect x={x - 4} y={y} width="8" height="46" rx="3" fill="#9A7350" />
    <circle cx={x} cy={y - 8} r={r} fill="#7DB589" />
    <circle cx={x - 8} cy={y - 14} r={r * 0.55} fill="#93C79D" />
  </g>
);

const Flower = ({ x, y, color }: { x: number; y: number; color: string }) => (
  <g><line x1={x} y1={y} x2={x} y2={y + 14} stroke="#6FA57C" strokeWidth="3" /><circle cx={x} cy={y} r="6" fill={color} /><circle cx={x} cy={y} r="2.2" fill="#FFF3C9" /></g>
);

const Cloud = ({ x, y }: { x: number; y: number }) => (
  <g fill="#FFFFFF" opacity="0.9"><circle cx={x} cy={y} r="11" /><circle cx={x + 13} cy={y - 5} r="13" /><circle cx={x + 27} cy={y} r="10" /><rect x={x - 8} y={y} width="43" height="10" rx="5" /></g>
);

const BOOKS = ["#D98378", "#6E95C9", "#E3B65B", "#7FB08A", "#A88AC9"];
const Shelf = ({ x }: { x: number }) => (
  <g>
    <rect x={x} y="20" width="54" height="210" rx="4" fill="#A77D58" />
    {[0, 1, 2, 3].map((row) => (
      <g key={row}>
        <rect x={x + 4} y={26 + row * 50} width="46" height="44" fill="#7F5B3C" />
        {BOOKS.map((_, i) => <rect key={i} x={x + 6 + i * 8.6} y={34 + row * 50 + ((i + row) % 3) * 4} width="7" height={36 - ((i + row) % 3) * 4} rx="1" fill={BOOKS[(i + row) % 5]} />)}
      </g>
    ))}
  </g>
);

const Building = ({ x, y, w, color }: { x: number; y: number; w: number; color: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={240 - y} fill={color} />
    {Array.from({ length: Math.floor((225 - y) / 18) }, (_, r) => [0, 1].map((c) => (
      <rect key={`${r}-${c}`} x={x + 5 + c * (w / 2 - 1)} y={y + 8 + r * 18} width={w / 2 - 9} height="9" rx="1.5" fill={(r + c + x) % 3 === 0 ? "#57639A" : "#FFDE8A"} />
    )))}
  </g>
);

const Sparkle = ({ x, y, s = 7 }: { x: number; y: number; s?: number }) => (
  <path d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`} fill="#FFE9A3" />
);

const Window = ({ x }: { x: number }) => (
  <g><rect x={x} y="76" width="34" height="46" rx="6" fill="#BFE3F0" stroke="#B88A63" strokeWidth="4" /><path d={`M${x + 17} 76 V122 M${x} 99 H${x + 34}`} stroke="#B88A63" strokeWidth="3" /></g>
);

const Pendant = ({ x, y }: { x: number; y: number }) => (
  <g><line x1={x} y1="-20" x2={x} y2={y} stroke="#8B6A4C" strokeWidth="2" /><circle cx={x} cy={y + 14} r="17" fill="#FFE9A3" opacity="0.55" /><path d={`M${x - 13} ${y + 14} A13 14 0 0 1 ${x + 13} ${y + 14} Z`} fill="#D9774A" /></g>
);

const SCENES: Record<PlaceId, ReactNode> = {
  garden: <><Backdrop sky="#DDF1EC" ground="#A9D19C" /><Cloud x={-22} y={18} /><Tree x={-14} y={150} /><Tree x={214} y={140} r={28} /><Flower x={-28} y={226} color="#F0A9BD" /><Flower x={4} y={232} color="#F2CC5E" /><Flower x={198} y={230} color="#F0A9BD" /><Flower x={228} y={226} color="#FFFFFF" /></>,
  water: <><Backdrop sky="#DCF1F7" ground="#F2DDB0" groundY={236} /><circle cx="206" cy="22" r="20" fill="#FCD98A" /><Cloud x={-26} y={36} /><rect x="-40" y="150" width="280" height="88" fill="#7CC0D3" /><path d="M-40 168 q12 -9 24 0 t24 0 M180 168 q12 -9 24 0 t24 0 t24 0 M-40 198 q12 -9 24 0 t24 0 M180 198 q12 -9 24 0 t24 0 t24 0" stroke="#DDF3F7" strokeWidth="4" fill="none" /></>,
  library: <><Backdrop sky="#F0E2CB" ground="#CDA77E" groundY={230} /><Shelf x={-38} /><Shelf x={184} /></>,
  cafe: <><Backdrop sky="#F8E3CC" ground="#C89C74" groundY={230} /><Pendant x={-14} y={44} /><Pendant x={214} y={44} /><rect x="-36" y="180" width="46" height="7" rx="3" fill="#8B6A4C" /><rect x="-16" y="187" width="6" height="46" fill="#8B6A4C" /><path d="M-24 164 h18 v8 a9 8 0 0 1 -18 0 Z" fill="#FFFFFF" /><rect x="194" y="200" width="32" height="32" rx="5" fill="#D9774A" /><circle cx="210" cy="184" r="20" fill="#7DB589" /></>,
  home: <><Backdrop sky="#FBE9D3" ground="#D9AE84" groundY={230} /><Window x={-34} /><Window x={200} /><rect x="-36" y="186" width="40" height="44" rx="10" fill="#E58F78" /><rect x="-30" y="168" width="28" height="30" rx="9" fill="#EFA28D" /><rect x="207" y="182" width="5" height="50" fill="#8B6A4C" /><path d="M193 184 L200 156 H219 L226 184 Z" fill="#FBD98B" /></>,
  mountain: <><Backdrop sky="#D9ECF5" ground="#9CC48F" groundY={232} /><Cloud x={190} y={18} /><path d="M-70 234 L-8 84 L70 234 Z" fill="#8FA3B5" /><path d="M-8 84 L-26 128 L-12 120 L-2 130 L12 122 Z" fill="#FFFFFF" /><path d="M120 234 L206 100 L290 234 Z" fill="#7B91A5" /><path d="M206 100 L186 132 L200 126 L210 136 L226 131 Z" fill="#FFFFFF" /></>,
  city: <><Backdrop sky="#38406E" ground="#272D50" groundY={236} /><circle cx="212" cy="12" r="14" fill="#FFF0BF" /><Sparkle x={-22} y={14} s={6} /><Sparkle x={20} y={-4} s={5} /><Sparkle x={172} y={2} s={5} /><Building x={-40} y={92} w={34} color="#4C568C" /><Building x={-6} y={140} w={30} color="#5C679F" /><Building x={176} y={120} w={32} color="#5C679F" /><Building x={208} y={70} w={34} color="#4C568C" /></>,
  fantasy: <><Backdrop sky="#E3D5F6" ground="#C6B2E6" groundY={236} /><g fill="none" strokeWidth="8" opacity="0.8"><path d="M-34 236 A134 190 0 0 1 234 236" stroke="#F5B5C6" /><path d="M-26 236 A126 182 0 0 1 226 236" stroke="#FBE0A0" /><path d="M-18 236 A118 174 0 0 1 218 236" stroke="#A9DCCB" /></g><Cloud x={-32} y={226} /><Cloud x={196} y={226} /><Sparkle x={-20} y={20} s={11} /><Sparkle x={218} y={34} s={12} /><Sparkle x={24} y={2} /><Sparkle x={182} y={-2} /></>,
};

export default function DoorScene({ place }: { place?: PlaceId }) {
  return <>{place ? SCENES[place] : <rect x="-40" y="-20" width="280" height="290" fill="#F4EDE1" />}</>;
}
