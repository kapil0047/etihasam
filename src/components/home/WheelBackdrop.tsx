/**
 * The night landscape behind the Wheel of History: Aravalli ridges, a distant
 * Kumbhalgarh-like wall with round bastions and a hilltop palace, the ochre
 * ground of Haldighati, two Bhagwa flags and a restrained shaft of light on the
 * wheel. Pure SVG, anchored to the top of the section so the horizon falls
 * behind the lower half of the wheel. Kept dark: the centre stays the
 * brightest point on screen.
 */

// A crenellated wall following a ridge: merlons every `step` units.
function wallPath(points: [number, number][], step = 9, h = 5) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let k = 1; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n;
      const y = y0 + ((y1 - y0) * k) / n;
      const xm = x0 + ((x1 - x0) * (k - 0.5)) / n;
      const ym = y0 + ((y1 - y0) * (k - 0.5)) / n;
      d += ` L${xm.toFixed(1)} ${ym.toFixed(1)} L${xm.toFixed(1)} ${(ym - h).toFixed(1)} L${x.toFixed(1)} ${(y - h).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  return d;
}

const RIDGE: [number, number][] = [
  [60, 676],
  [130, 662],
  [205, 640],
  [262, 622],
  [318, 604],
  [372, 596],
  [430, 604],
  [496, 622],
  [560, 646],
];
const BASTIONS: [number, number, number][] = [
  [108, 666, 11],
  [182, 646, 12],
  [250, 626, 12],
  [452, 610, 11],
  [522, 632, 12],
];

export function WheelBackdrop() {
  const wall = wallPath(RIDGE);
  return (
    <svg
      className="woh-backdrop"
      viewBox="0 0 1600 1600"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="woh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050c13" />
          <stop offset="0.22" stopColor="#081520" />
          <stop offset="0.4" stopColor="#13212e" />
          <stop offset="0.5" stopColor="#0b1722" />
          <stop offset="1" stopColor="#07121c" />
        </linearGradient>
        <radialGradient id="woh-horizon" cx="800" cy="640" r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d6b77a" stopOpacity="0.15" />
          <stop offset="0.4" stopColor="#ae8547" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ae8547" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="woh-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f2e9" stopOpacity="0.07" />
          <stop offset="0.6" stopColor="#d6b77a" stopOpacity="0.025" />
          <stop offset="1" stopColor="#d6b77a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="woh-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#21364a" />
          <stop offset="1" stopColor="#152637" />
        </linearGradient>
        <linearGradient id="woh-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#152431" />
          <stop offset="1" stopColor="#0c1720" />
        </linearGradient>
        <linearGradient id="woh-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c2318" />
          <stop offset="0.12" stopColor="#1a1914" />
          <stop offset="0.45" stopColor="#0d141a" />
          <stop offset="1" stopColor="#07121c" />
        </linearGradient>
        <linearGradient id="woh-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c3cb" stopOpacity="0" />
          <stop offset="1" stopColor="#b9c3cb" stopOpacity="0.06" />
        </linearGradient>
        <radialGradient id="woh-vignette" cx="800" cy="560" r="980" gradientUnits="userSpaceOnUse">
          <stop offset="0.5" stopColor="#050c13" stopOpacity="0" />
          <stop offset="1" stopColor="#050c13" stopOpacity="0.8" />
        </radialGradient>
      </defs>

      <rect width="1600" height="1600" fill="url(#woh-sky)" />
      <rect width="1600" height="1100" fill="url(#woh-horizon)" />

      {/* light falling on the wheel */}
      <path d="M700 -20 L900 -20 L1120 1000 L480 1000 Z" fill="url(#woh-beam)" />
      <path d="M770 -20 L830 -20 L950 1000 L650 1000 Z" fill="url(#woh-beam)" />

      {/* far Aravalli ridges */}
      <path
        d="M0 610 C90 586 170 556 250 566 C330 576 380 540 470 546 C560 552 610 590 700 584 C790 578 840 536 930 542 C1030 548 1080 590 1170 582 C1260 574 1320 538 1410 548 C1490 556 1550 580 1600 576 L1600 1600 L0 1600 Z"
        fill="url(#woh-far)"
        opacity="0.8"
      />
      <path
        d="M0 640 C110 616 200 600 300 608 C420 618 520 584 640 596 C760 608 860 640 980 628 C1100 616 1180 590 1300 600 C1420 610 1520 630 1600 624 L1600 1600 L0 1600 Z"
        fill="#152433"
        opacity="0.6"
      />
      <rect y="520" width="1600" height="150" fill="url(#woh-haze)" />

      {/* Kumbhalgarh-like ridge, left: crenellated wall, round bastions, hilltop palace */}
      <g fill="#0f1c28">
        <path d="M0 700 C80 684 150 664 230 636 C290 614 340 598 380 594 C430 592 480 610 540 640 C600 670 650 694 700 712 L700 1600 L0 1600 Z" />
        <path d={`${wall} L560 700 L60 700 Z`} />
        {BASTIONS.map(([x, y, r]) => (
          <path key={x} d={`M${x - r} ${y + 8} L${x - r} ${y - r * 0.4} A${r} ${r * 0.8} 0 0 1 ${x + r} ${y - r * 0.4} L${x + r} ${y + 8} Z`} />
        ))}
        {/* palace block with chhatris */}
        <path d="M330 600 L330 566 L344 566 L344 556 L402 556 L402 566 L416 566 L416 600 Z" />
        <path d="M350 556 L350 540 L396 540 L396 556 Z" />
        <path d="M352 540 a8 7 0 0 1 16 0 Z M378 540 a8 7 0 0 1 16 0 Z" />
        <path d="M366 533 a7 9 0 0 1 14 0 L373 524 Z" />
      </g>
      <line x1="373" y1="524" x2="373" y2="494" stroke="#3a3328" strokeWidth="1.3" />
      <path className="woh-flag" d="M374 495 L398 500 L388 505 L398 510 L374 512 Z" fill="#df7026" opacity="0.85" />

      {/* mid ridges, right */}
      <path
        d="M720 760 C820 724 900 708 1000 712 C1100 716 1150 680 1240 672 C1340 664 1400 694 1480 684 C1530 678 1570 664 1600 666 L1600 1600 L720 1600 Z"
        fill="url(#woh-mid)"
      />

      {/* Haldighati: ochre ground in the foreground */}
      <path
        d="M0 800 C140 772 270 764 410 780 C550 796 650 836 800 832 C950 828 1060 790 1210 784 C1360 778 1480 800 1600 794 L1600 1600 L0 1600 Z"
        fill="url(#woh-ground)"
      />
      <path
        d="M0 800 C140 772 270 764 410 780 C550 796 650 836 800 832 C950 828 1060 790 1210 784 C1360 778 1480 800 1600 794"
        fill="none"
        stroke="#ae8547"
        strokeOpacity="0.2"
        strokeWidth="1.2"
      />
      {/* a Bhagwa flag on the foreground rise, right */}
      <line x1="1330" y1="784" x2="1330" y2="724" stroke="#2a251d" strokeWidth="1.8" />
      <path className="woh-flag woh-flag-2" d="M1331 725 L1368 732 L1354 739 L1368 746 L1331 748 Z" fill="#df7026" opacity="0.8" />

      <rect width="1600" height="1600" fill="url(#woh-vignette)" />
    </svg>
  );
}
