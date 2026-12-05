export const SITE = {
  title: "Neo's Buffet Infinity",
  /** 导航栏左上角品牌名，<em> 里的部分会被渐变高亮 */
  brand: "Neo's <em>Buffet Infinity</em>",
  /** 首页大标题，<em> 里的部分会被渐变高亮 */
  heroTitle: "All you <em>can eat</em>",
  /** 只用于 SEO meta 和 RSS，首页不再显示 */
  description: "记录收藏，技术碎片，爱好。",
  author: "NeoNought",
  startYear: 2025,
  /** 页脚和 /buffet 的"餐厅信息"。地址和电话都是虚构的，但写得像真的：
   *  Kestrel Street 在波士顿查不到这条路（2026-12 搜过），02118 是 South End 的真邮编；
   *  555-01xx 是北美保留给虚构作品的号段，永远打不通。 */
  shop: {
    address: "214 Kestrel Street, Boston, MA 02118",
    phone: "(617) 555-0142",
    hours: "全天营业 · 无限续盘",
  },
  nav: [
    { href: "/", label: "首页", labelEn: "Home" },
    { href: "/archive", label: "归档", labelEn: "Archive" },
    { href: "/tags", label: "标签", labelEn: "Tags" },
    { href: "/music", label: "音乐", labelEn: "Music" },
    { href: "/buffet", label: "餐厅", labelEn: "Restaurant" },
    { href: "/about", label: "关于", labelEn: "About" },
  ],
} as const;
