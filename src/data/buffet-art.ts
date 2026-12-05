/**
 * /buffet 页面的地图，内联 SVG。菜品、饮品和店面已经换成照片（src/assets/buffet/）。
 *
 * 地图上的文字用 .i18n 的 <text>，跟着中/EN 切换；底色和线条用站点的 CSS 变量，跟着明暗主题走。
 */

/** 地图：虚构街区，路名全是编的 */
const label = (x: number, y: number, zh: string, en: string, opts = "") => `
  <text x="${x}" y="${y}" ${opts} class="i18n" data-lang="zh">${zh}</text>
  <text x="${x}" y="${y}" ${opts} class="i18n" data-lang="en">${en}</text>`;

export const MAP = `
<svg viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="店铺位置示意图">
  <rect width="800" height="460" fill="var(--bg-elevated)"/>
  <g fill="var(--surface-hover)" stroke="var(--border)" stroke-width="1.5">
    <rect x="30" y="30" width="170" height="110" rx="10"/><rect x="230" y="30" width="190" height="110" rx="10"/>
    <rect x="30" y="300" width="170" height="130" rx="10"/><rect x="460" y="300" width="140" height="130" rx="10"/>
    <rect x="630" y="300" width="140" height="130" rx="10"/><rect x="460" y="30" width="310" height="80" rx="10"/>
  </g>
  <!-- 公园 -->
  <rect x="230" y="300" width="200" height="130" rx="14" fill="rgba(110,170,90,.22)" stroke="rgba(110,170,90,.5)" stroke-width="1.5"/>
  ${[[270, 340], [300, 380], [360, 350], [390, 395], [330, 408], [260, 400]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="rgba(110,170,90,.45)"/>`)
    .join("")}
  <path d="M250 320 q60 50 160 40" stroke="rgba(120,170,220,.55)" stroke-width="8" fill="none" stroke-linecap="round"/>

  <!-- 街道 -->
  <g stroke="var(--border-strong)" stroke-linecap="round" fill="none">
    <path d="M0 175 H800" stroke-width="26"/>
    <path d="M0 265 H800" stroke-width="16"/>
    <path d="M215 0 V460" stroke-width="16"/>
    <path d="M445 0 V460" stroke-width="16"/>
    <path d="M615 120 V460" stroke-width="12"/>
  </g>
  <path d="M0 175 H800" stroke="var(--accent-3)" stroke-width="2" stroke-dasharray="14 12" opacity=".7"/>

  <g font-family="ui-rounded, sans-serif" font-size="13" fill="var(--text-muted)">
    ${label(24, 168, "Kestrel Street", "Kestrel Street", 'font-weight="700"')}
    ${label(24, 259, "Pell Street", "Pell Street")}
    ${label(210, 452, "Marden Avenue", "Marden Avenue", 'transform="rotate(-90 210 452)"')}
    ${label(440, 452, "Thorne Place", "Thorne Place", 'transform="rotate(-90 440 452)"')}
    ${label(610, 452, "Ashby Way", "Ashby Way", 'transform="rotate(-90 610 452)"')}
  </g>
  <g font-family="ui-rounded, sans-serif" font-size="12" fill="var(--text-faint)" text-anchor="middle">
    ${label(330, 316, "Ludlow Green 公园", "Ludlow Green")}
    ${label(115, 90, "Kestrel Square 停车楼", "Kestrel Square Garage")}
    ${label(325, 90, "Pell Street 药房", "Pell Street Pharmacy")}
    ${label(115, 370, "Marden 健身房", "Marden Fitness")}
    ${label(530, 370, "自助洗衣店", "Thorne Laundromat")}
    ${label(700, 370, "The Ashby 酒店", "The Ashby Hotel")}
  </g>

  <!-- 地铁站 -->
  <circle cx="330" cy="175" r="15" fill="var(--bg)" stroke="#5fa84a" stroke-width="3"/>
  <text x="330" y="180" text-anchor="middle" font-family="ui-rounded, sans-serif" font-size="14" font-weight="800" fill="#5fa84a">T</text>
  <g font-family="ui-rounded, sans-serif" font-size="12" fill="var(--text-muted)" text-anchor="middle">
    ${label(330, 212, "Kestrel Square 站（绿线）", "Kestrel Square (Green Line)")}
  </g>

  <!-- 店 -->
  <rect x="470" y="122" width="130" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
  <g font-family="ui-rounded, sans-serif" font-size="13" font-weight="700" fill="var(--accent)" text-anchor="middle">
    ${label(535, 145, "Buffet ∞ 本店", "Buffet ∞ (Us)")}
  </g>
  <g transform="translate(535 92)">
    <path d="M0 26 C-16 6 -18 -4 -18 -10 a18 18 0 0 1 36 0 c0 6 -2 16 -18 36z" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/>
    <circle cx="0" cy="-10" r="7" fill="var(--bg)"/>
  </g>

  <!-- 指北针 -->
  <g transform="translate(740 220)" font-family="ui-rounded, sans-serif">
    <circle r="22" fill="var(--bg)" stroke="var(--border-strong)" stroke-width="1.5"/>
    <path d="M0 -16 L6 2 L0 -2 L-6 2 Z" fill="var(--accent)"/>
    <text y="14" text-anchor="middle" font-size="10" fill="var(--text-muted)">N</text>
  </g>
</svg>`;
