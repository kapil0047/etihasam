/**
 * A faint line drawing of Rajasthan along the last page of the manuscript:
 * the Aravalli ridges, a hill fort with its bastions and Bhagwa flag, chhatris,
 * a palace with jharokhas and a stepped ghat. Decorative only.
 */
export function FooterPanorama() {
  const merlons = (x0: number, x1: number, y: number) => {
    let d = "";
    for (let x = x0; x < x1; x += 12) d += `M${x} ${y}v-6h6v6`;
    return d;
  };
  return (
    <svg aria-hidden viewBox="0 0 1600 150" preserveAspectRatio="xMidYMax slice" className="footer-panorama" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      {/* Aravalli ridges */}
      <path d="M0 132 C120 96 210 104 300 84 S470 60 560 92 690 116 780 98 930 70 1040 88 1190 120 1290 100 1460 72 1600 94" opacity="0.55" />
      <path d="M0 142 C160 122 300 128 420 116 S640 104 760 122 980 140 1120 126 1400 110 1600 128" opacity="0.4" />
      {/* Hill fort: walls stepping up the ridge, bastions, the palace at the top */}
      <path d="M150 120 L210 104 L268 92 L330 80 L392 76 L450 82" />
      <path d={merlons(214, 444, 104 - 18)} opacity="0.7" transform="translate(0 0)" />
      <path d="M226 101v-22h22v14M300 86v-26h24v22M372 77v-30h26v30" />
      <path d="M326 60h62v-22h-62zM340 38c0-10 8-16 17-16s17 6 17 16M357 22v-12" />
      <path d="M357 10l16 5-16 5" />
      {/* Chhatris */}
      <path d="M640 112v-26h40v26M636 86h48M640 86c0-14 9-22 20-22s20 8 20 22M660 64v-6" />
      <path d="M708 116v-18h28v18M704 98h36M708 98c0-10 6-15 14-15s14 5 14 15" />
      {/* Palace with jharokhas over a stepped ghat */}
      <path d="M1040 120V58h190v62M1032 58h206M1060 58V40h150v18M1086 40c0-12 10-20 22-20s22 8 22 20" />
      <path d="M1062 120v-26c0-8 6-14 13-14s13 6 13 14v26M1112 120v-26c0-8 6-14 13-14s13 6 13 14v26M1162 120v-26c0-8 6-14 13-14s13 6 13 14v26" opacity="0.8" />
      <path d="M1056 74h34M1106 74h34M1156 74h34M1206 74h18" opacity="0.6" />
      <path d="M1000 136h290M1012 128h266M1024 120h242" opacity="0.6" />
      <path d="M1135 20v-12M1135 8l14 4-14 4" />
      {/* Birds */}
      <path d="M820 40q6-6 12 0q6-6 12 0M880 28q5-5 10 0q5-5 10 0" opacity="0.5" />
    </svg>
  );
}
