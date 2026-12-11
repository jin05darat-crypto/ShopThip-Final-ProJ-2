// วาดภาพสินค้าเป็น SVG ตามสีที่ผู้ใช้เลือก
// ทำให้เปลี่ยนสีแล้วภาพเปลี่ยนตามได้จริง โดยไม่ต้องใช้ไฟล์รูป

// ปรับสีให้เข้มขึ้น (amt ติดลบ) หรืออ่อนลง (amt บวก)
function shade(hex, amt) {
  let c = hex.replace("#", "");
  let r = parseInt(c.slice(0, 2), 16);
  let g = parseInt(c.slice(2, 4), 16);
  let b = parseInt(c.slice(4, 6), 16);
  const f = (v) => {
    v = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt;
    return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  };
  return "#" + f(r) + f(g) + f(b);
}

const INK = "#4A2A24"; // สีเส้นรายละเอียดเล็กๆ

const ART = {
  lipstick(c) {
    return `
      <ellipse cx="100" cy="176" rx="34" ry="6" fill="#000" opacity=".08"/>
      <rect x="74" y="112" width="52" height="62" rx="6" fill="#E9C46A"/>
      <rect x="74" y="112" width="14" height="62" rx="6" fill="#F6DD95"/>
      <rect x="70" y="104" width="60" height="12" rx="4" fill="#D9A93F"/>
      <rect x="80" y="70" width="40" height="36" rx="3" fill="#EBD08C"/>
      <path d="M84 72 L84 38 Q84 26 100 20 L116 30 L116 72 Z" fill="${c}"/>
      <path d="M88 70 L88 40 Q88 32 96 27 L96 70 Z" fill="#fff" opacity=".25"/>`;
  },
  compact(c) {
    return `
      <ellipse cx="100" cy="168" rx="62" ry="10" fill="#000" opacity=".08"/>
      <ellipse cx="100" cy="120" rx="66" ry="44" fill="#F4C9D0"/>
      <ellipse cx="100" cy="112" rx="66" ry="44" fill="#FBE3E7"/>
      <ellipse cx="100" cy="112" rx="50" ry="32" fill="${shade(c, -0.08)}"/>
      <ellipse cx="100" cy="108" rx="46" ry="28" fill="${c}"/>
      <ellipse cx="86" cy="100" rx="16" ry="7" fill="#fff" opacity=".35"/>
      <ellipse cx="128" cy="70" rx="30" ry="14" fill="#fff" stroke="#EBD2D6" stroke-width="2"/>
      <path d="M112 66 q16 -8 32 0" stroke="#E2B7BE" stroke-width="3" fill="none"/>`;
  },
  serum(c) {
    return `
      <ellipse cx="100" cy="178" rx="36" ry="6" fill="#000" opacity=".08"/>
      <rect x="66" y="84" width="68" height="92" rx="16" fill="${shade(c, 0.45)}"/>
      <rect x="66" y="112" width="68" height="64" rx="16" fill="${c}" opacity=".85"/>
      <rect x="76" y="92" width="10" height="70" rx="5" fill="#fff" opacity=".45"/>
      <rect x="78" y="124" width="44" height="28" rx="4" fill="#FFF8EC"/>
      <rect x="84" y="131" width="32" height="3" rx="1.5" fill="${INK}" opacity=".6"/>
      <rect x="84" y="139" width="22" height="3" rx="1.5" fill="${INK}" opacity=".35"/>
      <rect x="84" y="70" width="32" height="18" rx="3" fill="#E9C46A"/>
      <path d="M88 70 Q88 30 100 30 Q112 30 112 70 Z" fill="${INK}"/>`;
  },
  palette(c) {
    let pans = "";
    const tones = [0.55, 0.3, 0.1, -0.05, -0.2, -0.35, 0.4, 0.15, -0.5];
    tones.forEach((t, i) => {
      const x = 62 + (i % 3) * 38;
      const y = 72 + Math.floor(i / 3) * 34;
      pans += `<circle cx="${x}" cy="${y}" r="14" fill="${shade(c, t)}"/>
               <circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity=".25"/>`;
    });
    return `
      <ellipse cx="100" cy="172" rx="66" ry="8" fill="#000" opacity=".08"/>
      <rect x="36" y="48" width="128" height="120" rx="14" fill="#5A3A33"/>
      <rect x="40" y="52" width="120" height="112" rx="11" fill="#F6E8D6"/>
      ${pans}`;
  },
  tshirt(c) {
    return `
      <ellipse cx="100" cy="178" rx="54" ry="6" fill="#000" opacity=".08"/>
      <path d="M70 30 L40 44 L22 82 L48 94 L56 78 L56 172 L144 172 L144 78 L152 94 L178 82 L160 44 L130 30 Q122 46 100 46 Q78 46 70 30 Z" fill="${c}"/>
      <path d="M70 30 Q78 46 100 46 Q122 46 130 30 Q120 40 100 40 Q80 40 70 30 Z" fill="${shade(c, -0.18)}"/>
      <path d="M56 78 L56 172 L72 172 L72 80 Z" fill="#fff" opacity=".12"/>
      <path d="M144 100 L144 172 L132 172 Z" fill="#000" opacity=".06"/>`;
  },
  tote(c) {
    return `
      <ellipse cx="100" cy="180" rx="56" ry="6" fill="#000" opacity=".08"/>
      <path d="M74 80 Q74 30 100 30 Q126 30 126 80" stroke="${shade(c, -0.25)}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M50 78 L150 78 L158 176 L42 176 Z" fill="${c}"/>
      <path d="M50 78 L150 78 L151 90 L49 90 Z" fill="${shade(c, -0.12)}"/>
      <rect x="82" y="112" width="36" height="36" rx="18" fill="none" stroke="${shade(c, -0.3)}" stroke-width="3"/>
      <text x="100" y="135" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="${shade(c, -0.35)}">ST</text>`;
  },
  sneaker(c) {
    return `
      <ellipse cx="102" cy="166" rx="78" ry="7" fill="#000" opacity=".08"/>
      <path d="M26 132 Q24 98 46 96 L86 92 Q104 70 128 74 L140 76 Q150 104 176 118 Q186 126 182 146 L28 146 Z" fill="${c}"/>
      <path d="M24 140 L184 140 Q186 156 176 158 L32 158 Q22 156 24 140 Z" fill="#FFF9EF" stroke="${shade('#F6EEDF', -0.15)}" stroke-width="2"/>
      <path d="M96 92 L110 112 M106 86 L120 106 M116 80 L130 100" stroke="#FFF9EF" stroke-width="4" stroke-linecap="round"/>
      <path d="M140 76 Q150 104 176 118" stroke="${shade(c, -0.2)}" stroke-width="3" fill="none"/>
      <circle cx="60" cy="122" r="7" fill="${shade(c, -0.2)}"/>`;
  },
  dress(c) {
    return `
      <ellipse cx="100" cy="182" rx="60" ry="6" fill="#000" opacity=".08"/>
      <path d="M80 22 L84 40 Q100 50 116 40 L120 22 Q132 26 136 40 L150 50 Q156 66 140 72 L128 64 L124 92 L162 176 L38 176 L76 92 L72 64 L60 72 Q44 66 50 50 L64 40 Q68 26 80 22 Z" fill="${c}"/>
      <path d="M76 92 L124 92 L122 102 L78 102 Z" fill="${shade(c, -0.2)}"/>
      <path d="M100 102 Q92 120 86 132 M100 102 Q108 120 114 132" stroke="${shade(c, -0.2)}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M76 120 L58 176 M124 120 L142 176 M100 130 L100 176" stroke="${shade(c, -0.1)}" stroke-width="2" opacity=".7"/>`;
  },
  headphones(c) {
    return `
      <ellipse cx="100" cy="176" rx="60" ry="6" fill="#000" opacity=".08"/>
      <path d="M44 120 Q40 34 100 32 Q160 34 156 120" stroke="${shade(c, -0.15)}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M48 112 Q46 44 100 42 Q154 44 152 112" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="26" y="102" width="44" height="68" rx="20" fill="${c}"/>
      <rect x="130" y="102" width="44" height="68" rx="20" fill="${c}"/>
      <rect x="58" y="108" width="14" height="56" rx="7" fill="${shade(c, -0.3)}"/>
      <rect x="128" y="108" width="14" height="56" rx="7" fill="${shade(c, -0.3)}"/>
      <rect x="32" y="110" width="8" height="38" rx="4" fill="#fff" opacity=".35"/>`;
  },
  speaker(c) {
    return `
      <ellipse cx="100" cy="174" rx="64" ry="7" fill="#000" opacity=".08"/>
      <rect x="40" y="46" width="120" height="122" rx="14" fill="${c}"/>
      <rect x="40" y="46" width="120" height="18" rx="9" fill="#fff" opacity=".2"/>
      <circle cx="100" cy="112" r="40" fill="${shade(c, -0.2)}"/>
      <circle cx="100" cy="112" r="32" fill="#E8697A"/>
      <circle cx="100" cy="112" r="14" fill="#C9473A"/>
      <circle cx="100" cy="112" r="5" fill="${INK}"/>
      <circle cx="54" cy="58" r="4" fill="${INK}" opacity=".5"/>`;
  },
  phonecase(c) {
    return `
      <ellipse cx="100" cy="182" rx="44" ry="6" fill="#000" opacity=".08"/>
      <rect x="58" y="16" width="84" height="164" rx="20" fill="${shade(c, -0.12)}"/>
      <rect x="62" y="20" width="76" height="156" rx="17" fill="${c}"/>
      <rect x="70" y="30" width="38" height="40" rx="11" fill="${shade(c, -0.22)}"/>
      <circle cx="81" cy="42" r="7" fill="${INK}"/><circle cx="97" cy="42" r="7" fill="${INK}"/>
      <circle cx="81" cy="59" r="7" fill="${INK}"/><circle cx="97" cy="59" r="3" fill="#F6EEDF"/>
      <rect x="68" y="80" width="8" height="80" rx="4" fill="#fff" opacity=".25"/>`;
  },
  powerbank(c) {
    return `
      <ellipse cx="100" cy="176" rx="50" ry="7" fill="#000" opacity=".08"/>
      <rect x="54" y="30" width="92" height="142" rx="18" fill="${c}"/>
      <rect x="54" y="30" width="22" height="142" rx="11" fill="#fff" opacity=".22"/>
      <rect x="84" y="36" width="32" height="6" rx="3" fill="${shade(c, -0.35)}"/>
      <circle cx="88" cy="150" r="4" fill="#5FBF7F"/><circle cx="100" cy="150" r="4" fill="#5FBF7F"/>
      <circle cx="112" cy="150" r="4" fill="#5FBF7F"/><circle cx="124" cy="150" r="4" fill="${shade(c, -0.2)}"/>
      <text x="100" y="104" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="20" fill="${shade(c, -0.4)}">volta</text>`;
  },
  mug(c) {
    const heart = (x, y, s) =>
      `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C0 -2 8 -2 8 4 C8 -2 16 -2 16 4 C16 10 8 14 8 16 C8 14 0 10 0 4 Z" fill="${c}"/>`;
    return `
      <ellipse cx="96" cy="176" rx="56" ry="7" fill="#000" opacity=".08"/>
      <path d="M140 76 Q176 78 172 112 Q168 140 140 140" stroke="#EADBC4" stroke-width="14" fill="none"/>
      <rect x="44" y="52" width="100" height="122" rx="16" fill="#F7EBD8"/>
      <ellipse cx="94" cy="54" rx="50" ry="8" fill="#E9D9BF"/>
      ${heart(56, 72, 1)}${heart(96, 66, 1.1)}${heart(74, 100, 1.2)}${heart(114, 98, 1)}
      ${heart(54, 132, 1.1)}${heart(96, 132, 1.2)}${heart(122, 140, 0.8)}
      <rect x="50" y="60" width="10" height="100" rx="5" fill="#fff" opacity=".35"/>`;
  },
  lamp(c) {
    return `
      <ellipse cx="100" cy="176" rx="50" ry="7" fill="#000" opacity=".08"/>
      <ellipse cx="100" cy="166" rx="38" ry="9" fill="${shade(c, -0.15)}"/>
      <ellipse cx="100" cy="162" rx="38" ry="9" fill="${c}"/>
      <path d="M92 92 Q88 140 76 160 L124 160 Q112 140 108 92 Z" fill="${c}"/>
      <path d="M96 96 Q94 136 86 156 L92 156 Q98 136 100 96 Z" fill="#fff" opacity=".3"/>
      <path d="M34 98 Q34 30 100 28 Q166 30 166 98 Z" fill="${c}"/>
      <path d="M34 98 L166 98 Q162 106 100 106 Q38 106 34 98 Z" fill="${shade(c, -0.18)}"/>
      <path d="M54 80 Q56 46 92 38" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".45"/>`;
  },
  pillow(c) {
    return `
      <ellipse cx="100" cy="174" rx="70" ry="7" fill="#000" opacity=".08"/>
      <path d="M40 60 Q60 40 80 54 Q100 70 120 54 Q140 40 160 60 Q172 100 160 140 Q140 162 120 148 Q100 132 80 148 Q60 162 40 140 Q28 100 40 60 Z" fill="${c}"/>
      <path d="M52 70 Q66 58 80 68" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".35"/>
      <path d="M100 76 Q88 100 100 124 Q112 100 100 76 Z" fill="${shade(c, -0.15)}"/>
      <path d="M60 100 Q100 92 140 100" stroke="${shade(c, -0.15)}" stroke-width="3" fill="none"/>`;
  },
  vase(c) {
    const dot = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}" fill="${c}"/>`;
    return `
      <ellipse cx="100" cy="176" rx="54" ry="7" fill="#000" opacity=".08"/>
      <rect x="84" y="34" width="32" height="30" rx="6" fill="#F3E6D0"/>
      <ellipse cx="100" cy="36" rx="16" ry="5" fill="#D9C7A8"/>
      <path d="M86 60 Q30 74 32 120 Q36 172 100 172 Q164 172 168 120 Q170 74 114 60 Z" fill="#F7EEDF"/>
      ${dot(60, 104, 10)}${dot(100, 92, 10)}${dot(140, 104, 10)}${dot(48, 136, 8)}
      ${dot(80, 128, 11)}${dot(120, 128, 11)}${dot(152, 136, 8)}${dot(100, 158, 9)}${dot(66, 158, 7)}${dot(134, 158, 7)}
      <path d="M50 96 Q46 120 54 144" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".5"/>`;
  },
  perfume(c) {
    return `
      <ellipse cx="100" cy="176" rx="46" ry="7" fill="#000" opacity=".08"/>
      <rect x="84" y="28" width="32" height="30" rx="5" fill="#B9845A"/>
      <rect x="84" y="28" width="8" height="30" rx="4" fill="#fff" opacity=".2"/>
      <rect x="92" y="56" width="16" height="12" fill="#E6D3B3"/>
      <rect x="52" y="66" width="96" height="108" rx="18" fill="${shade(c, 0.35)}" opacity=".9"/>
      <rect x="60" y="88" width="80" height="80" rx="12" fill="${c}"/>
      <rect x="62" y="74" width="10" height="88" rx="5" fill="#fff" opacity=".45"/>
      <rect x="74" y="110" width="52" height="30" rx="3" fill="#FFF8EC"/>
      <rect x="82" y="119" width="36" height="3" rx="1.5" fill="${INK}" opacity=".6"/>
      <rect x="88" y="127" width="24" height="3" rx="1.5" fill="${INK}" opacity=".35"/>`;
  },
  hat(c) {
    return `
      <ellipse cx="100" cy="164" rx="80" ry="9" fill="#000" opacity=".08"/>
      <ellipse cx="100" cy="134" rx="84" ry="24" fill="${shade(c, -0.12)}"/>
      <ellipse cx="100" cy="130" rx="84" ry="22" fill="${c}"/>
      <path d="M50 128 Q52 58 100 54 Q148 58 150 128 Q100 144 50 128 Z" fill="${c}"/>
      <path d="M52 112 Q100 128 148 112 L150 126 Q100 142 50 126 Z" fill="${shade(c, -0.22)}"/>
      ${[66, 82, 100, 118, 134].map((x) => `<path d="M${x} ${x === 100 ? 56 : 62} Q${x + (x - 100) * 0.1} 90 ${x + (x - 100) * 0.12} 112" stroke="${shade(c, -0.08)}" stroke-width="2" fill="none"/>`).join("")}
      <path d="M62 100 Q66 74 86 64" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>`;
  },
  socks(c) {
    const sock = (x, col, rot) => `
      <g transform="translate(${x} 20) rotate(${rot} 30 80)">
        <path d="M14 0 L50 0 L50 96 Q50 120 74 126 Q92 132 88 150 Q84 164 62 160 L30 152 Q10 146 12 122 Z" fill="${col}"/>
        <rect x="14" y="0" width="36" height="22" fill="${shade(col, -0.15)}"/>
        <path d="M14 8 H50 M14 15 H50" stroke="${shade(col, 0.3)}" stroke-width="2"/>
        <path d="M62 160 Q84 164 88 150 Q80 138 66 140 Z" fill="${shade(col, -0.2)}"/>
      </g>`;
    return `
      <ellipse cx="100" cy="182" rx="70" ry="6" fill="#000" opacity=".08"/>
      ${sock(16, shade(c, 0.35), -6)}${sock(66, c, 0)}${sock(112, shade(c, -0.18), 6)}`;
  },
  watch(c) {
    return `
      <ellipse cx="100" cy="182" rx="40" ry="6" fill="#000" opacity=".08"/>
      <rect x="74" y="14" width="52" height="60" rx="14" fill="${c}"/>
      <rect x="74" y="126" width="52" height="56" rx="14" fill="${c}"/>
      <circle cx="100" cy="160" r="3" fill="${shade(c, -0.25)}"/><circle cx="100" cy="148" r="3" fill="${shade(c, -0.25)}"/>
      <rect x="56" y="50" width="88" height="100" rx="26" fill="#3A2A28"/>
      <rect x="64" y="58" width="72" height="84" rx="20" fill="#1E1A1A"/>
      <text x="100" y="98" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="22" fill="#FDF7EC">10:24</text>
      <path d="M78 118 a22 22 0 0 1 44 0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="144" y="84" width="8" height="22" rx="4" fill="#3A2A28"/>
      <rect x="66" y="60" width="8" height="40" rx="4" fill="#fff" opacity=".15"/>`;
  },
  mouse(c) {
    return `
      <ellipse cx="100" cy="176" rx="50" ry="8" fill="#000" opacity=".08"/>
      <path d="M100 26 Q148 26 152 92 Q156 170 100 172 Q44 170 48 92 Q52 26 100 26 Z" fill="${c}"/>
      <path d="M100 26 L100 86" stroke="${shade(c, -0.22)}" stroke-width="3"/>
      <path d="M50 86 Q100 98 150 86" stroke="${shade(c, -0.15)}" stroke-width="3" fill="none"/>
      <rect x="94" y="44" width="12" height="24" rx="6" fill="${shade(c, -0.3)}"/>
      <path d="M62 60 Q66 40 84 34" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".4"/>`;
  },
  candle(c) {
    return `
      <ellipse cx="100" cy="176" rx="56" ry="8" fill="#000" opacity=".08"/>
      <path d="M100 40 Q112 56 106 68 Q100 76 94 68 Q88 56 100 40 Z" fill="#F2A23A"/>
      <path d="M100 52 Q105 60 102 66 Q100 70 98 66 Q95 60 100 52 Z" fill="#FFE08A"/>
      <rect x="98" y="68" width="4" height="16" fill="${INK}"/>
      <rect x="48" y="80" width="104" height="94" rx="14" fill="#F7EEDF"/>
      <ellipse cx="100" cy="82" rx="52" ry="10" fill="${shade(c, 0.4)}"/>
      <rect x="48" y="110" width="104" height="36" fill="${c}"/>
      <text x="100" y="134" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="${shade(c, -0.45)}">klin hom</text>
      <rect x="54" y="88" width="9" height="78" rx="4.5" fill="#fff" opacity=".4"/>`;
  },
  plant(c) {
    const leaf = (x1, y1, x2, y2, w) => `<path d="M${x1} ${y1} Q${x1 - w} ${(y1 + y2) / 2} ${x2} ${y2} Q${x1 + w} ${(y1 + y2) / 2} ${x1} ${y1} Z" fill="#3E8E63"/>`;
    return `
      <ellipse cx="100" cy="180" rx="50" ry="7" fill="#000" opacity=".08"/>
      ${leaf(100, 112, 100, 20, 16)}${leaf(92, 112, 62, 34, 14)}${leaf(108, 112, 140, 36, 14)}
      ${leaf(86, 114, 46, 62, 12)}${leaf(114, 114, 156, 66, 12)}
      <path d="M100 30 L100 108 M64 40 L90 108 M138 42 L110 108" stroke="#6FB78C" stroke-width="2.5" opacity=".7"/>
      <path d="M58 112 L142 112 L132 176 L68 176 Z" fill="${c}"/>
      <rect x="54" y="106" width="92" height="16" rx="5" fill="${shade(c, -0.12)}"/>
      <path d="M66 126 L72 170" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>`;
  },
  mascara(c) {
    return `
      <ellipse cx="100" cy="182" rx="40" ry="6" fill="#000" opacity=".08"/>
      <g transform="rotate(-18 100 100)">
        <rect x="84" y="18" width="32" height="70" rx="8" fill="${INK}"/>
        <rect x="84" y="86" width="32" height="92" rx="10" fill="${c}"/>
        <rect x="90" y="94" width="7" height="76" rx="3.5" fill="#fff" opacity=".35"/>
        <rect x="80" y="82" width="40" height="8" rx="3" fill="#E9C46A"/>
      </g>`;
  },
  tube(c) {
    return `
      <ellipse cx="100" cy="180" rx="44" ry="6" fill="#000" opacity=".08"/>
      <path d="M62 28 L138 28 L132 150 Q100 158 68 150 Z" fill="${c}"/>
      <rect x="62" y="22" width="76" height="12" rx="3" fill="${shade(c, -0.2)}"/>
      <rect x="80" y="150" width="40" height="28" rx="6" fill="${shade(c, -0.25)}"/>
      <rect x="76" y="64" width="48" height="44" rx="6" fill="#FFF8EC"/>
      <text x="100" y="86" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="${INK}">SPF50</text>
      <rect x="84" y="94" width="32" height="3" rx="1.5" fill="${INK}" opacity=".4"/>
      <rect x="70" y="36" width="8" height="100" rx="4" fill="#fff" opacity=".3"/>`;
  },
  jeans(c) {
    return `
      <ellipse cx="100" cy="184" rx="60" ry="6" fill="#000" opacity=".08"/>
      <path d="M56 22 L144 22 L156 180 L112 180 L100 80 L88 180 L44 180 Z" fill="${c}"/>
      <rect x="56" y="22" width="88" height="14" fill="${shade(c, -0.18)}"/>
      <circle cx="100" cy="29" r="3.5" fill="#E9C46A"/>
      <path d="M100 36 L100 74" stroke="${shade(c, -0.3)}" stroke-width="2.5"/>
      <path d="M62 44 Q76 56 92 44 M108 44 Q124 56 138 44" stroke="${shade(c, 0.25)}" stroke-width="2" fill="none" stroke-dasharray="4 3"/>
      <path d="M58 60 L62 170 M142 60 L138 170" stroke="#fff" stroke-width="4" opacity=".18"/>`;
  },
  glasses(c) {
    return `
      <ellipse cx="100" cy="150" rx="74" ry="7" fill="#000" opacity=".08"/>
      <path d="M22 84 L8 70 M178 84 L192 70" stroke="${shade(c, -0.2)}" stroke-width="6" stroke-linecap="round"/>
      <rect x="20" y="72" width="68" height="56" rx="26" fill="${c}"/>
      <rect x="112" y="72" width="68" height="56" rx="26" fill="${c}"/>
      <rect x="28" y="80" width="52" height="40" rx="20" fill="#3A2A28" opacity=".85"/>
      <rect x="120" y="80" width="52" height="40" rx="20" fill="#3A2A28" opacity=".85"/>
      <path d="M88 92 Q100 82 112 92" stroke="${c}" stroke-width="7" fill="none"/>
      <path d="M36 92 Q44 84 54 86 M128 92 Q136 84 146 86" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>`;
  },
  keyboard(c) {
    let keys = "";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) keys += `<rect x="${30 + k * 16}" y="${80 + r * 16}" width="12" height="12" rx="3" fill="${(r + k) % 5 === 0 ? shade(c, -0.25) : "#FFFDF8"}"/>`;
    return `
      <ellipse cx="100" cy="158" rx="84" ry="7" fill="#000" opacity=".08"/>
      <rect x="18" y="66" width="164" height="86" rx="14" fill="${c}"/>
      ${keys}
      <rect x="62" y="144" width="76" height="0" />`;
  },
  earbuds(c) {
    return `
      <ellipse cx="100" cy="174" rx="54" ry="7" fill="#000" opacity=".08"/>
      <rect x="50" y="88" width="100" height="82" rx="34" fill="${c}"/>
      <path d="M50 118 L150 118" stroke="${shade(c, -0.15)}" stroke-width="2.5"/>
      <circle cx="100" cy="140" r="3" fill="#5FBF7F"/>
      <g transform="rotate(-16 72 60)"><rect x="62" y="30" width="22" height="56" rx="11" fill="#FFFDF8"/><circle cx="73" cy="38" r="14" fill="#FFFDF8"/><circle cx="73" cy="36" r="6" fill="${shade(c, -0.3)}"/></g>
      <g transform="rotate(16 128 60)"><rect x="116" y="30" width="22" height="56" rx="11" fill="#FFFDF8"/><circle cx="127" cy="38" r="14" fill="#FFFDF8"/><circle cx="127" cy="36" r="6" fill="${shade(c, -0.3)}"/></g>
      <rect x="58" y="96" width="10" height="60" rx="5" fill="#fff" opacity=".3"/>`;
  },
  mousepad(c) {
    let sq = "";
    for (let r = 0; r < 6; r++) for (let k = 0; k < 9; k++) if ((r + k) % 2) sq += `<rect x="${24 + k * 17}" y="${58 + r * 15}" width="17" height="15" fill="${c}"/>`;
    return `
      <ellipse cx="100" cy="158" rx="84" ry="7" fill="#000" opacity=".08"/>
      <rect x="20" y="54" width="161" height="98" rx="14" fill="#FFFDF8"/>
      <g clip-path="inset(0 round 12px)">${sq}</g>
      <rect x="20" y="54" width="161" height="98" rx="14" fill="none" stroke="${shade(c, -0.25)}" stroke-width="4"/>`;
  },
  plate(c) {
    let petals = "";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      petals += `<ellipse cx="${100 + Math.cos(a) * 46}" cy="${100 + Math.sin(a) * 46}" rx="9" ry="9" fill="${c}"/>`;
    }
    return `
      <ellipse cx="100" cy="176" rx="70" ry="8" fill="#000" opacity=".08"/>
      <circle cx="100" cy="100" r="76" fill="#EADBC4"/>
      <circle cx="100" cy="98" r="76" fill="#FBF3E6"/>
      <circle cx="100" cy="98" r="54" fill="none" stroke="#EADBC4" stroke-width="3"/>
      ${petals}
      <circle cx="100" cy="98" r="10" fill="${shade(c, -0.2)}"/>`;
  },
  tumbler(c) {
    return `
      <ellipse cx="100" cy="182" rx="38" ry="6" fill="#000" opacity=".08"/>
      <rect x="86" y="10" width="8" height="40" rx="4" fill="#FFFDF8" stroke="${shade(c, -0.2)}" stroke-width="2"/>
      <rect x="62" y="36" width="76" height="22" rx="8" fill="${shade(c, -0.15)}"/>
      <path d="M64 56 L136 56 L128 178 L72 178 Z" fill="${c}"/>
      <path d="M72 66 L78 168" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".3"/>
      <path d="M136 72 Q162 76 160 110 Q158 136 134 138" stroke="${shade(c, -0.15)}" stroke-width="9" fill="none"/>`;
  },
  clock(c) {
    return `
      <ellipse cx="100" cy="182" rx="54" ry="6" fill="#000" opacity=".08"/>
      <circle cx="62" cy="40" r="20" fill="${shade(c, -0.15)}"/><circle cx="138" cy="40" r="20" fill="${shade(c, -0.15)}"/>
      <path d="M64 162 L52 180 M136 162 L148 180" stroke="${shade(c, -0.3)}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="100" cy="106" r="66" fill="${c}"/>
      <circle cx="100" cy="106" r="52" fill="#FFFDF8"/>
      ${[0, 1, 2, 3].map((i) => `<circle cx="${100 + Math.cos(i * Math.PI / 2) * 42}" cy="${106 + Math.sin(i * Math.PI / 2) * 42}" r="4" fill="${INK}"/>`).join("")}
      <path d="M100 106 L100 74 M100 106 L124 116" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="100" cy="106" r="6" fill="${shade(c, -0.3)}"/>`;
  },
  towel(c) {
    const t = (y, col) => `<rect x="34" y="${y}" width="132" height="34" rx="10" fill="${col}"/><rect x="34" y="${y + 24}" width="132" height="6" fill="${shade(col, -0.12)}"/>`;
    return `
      <ellipse cx="100" cy="178" rx="74" ry="7" fill="#000" opacity=".08"/>
      ${t(140, shade(c, -0.1))}${t(106, c)}${t(72, shade(c, 0.35))}
      <path d="M150 64 Q172 50 160 34" stroke="${shade(c, -0.25)}" stroke-width="3" fill="none"/>`;
  },
};

// คืนค่าภาพสินค้า: ถ้ามีไฟล์รูปจริงใน images/ จะใช้รูปจริง ถ้าไม่มีจะใช้ภาพวาด SVG
// colorIdx = ลำดับสีที่เลือก (0 = สีแรก)
function productArt(p, colorIdx) {
  const i = colorIdx || 0;
  const svg = `<svg viewBox="0 0 200 200" aria-hidden="true">${ART[p.art](p.colors[i].hex)}</svg>`;
  const main = IMG_FOLDER + p.img + IMG_EXT;
  const byColor = IMG_FOLDER + p.img + "-" + (i + 1) + IMG_EXT;
  return `<span class="art">${svg}<img src="${byColor}" data-main="${main}" alt="${p.name}"
    onload="this.parentNode.classList.add('has-photo')" onerror="photoFallback(this)"></span>`;
}

// ไม่มีรูปตามสี -> ลองรูปหลัก -> ถ้าไม่มีอีก ใช้ภาพวาดต่อไป
function photoFallback(img) {
  if (img.dataset.main && !img.src.endsWith(img.dataset.main)) {
    const main = img.dataset.main;
    img.dataset.main = "";
    img.src = main;
  } else {
    img.remove();
  }
}
