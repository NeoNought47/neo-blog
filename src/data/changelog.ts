/**
 * 站点本身的更新日志。只记技术和外观上的改动，发文章不算。
 * 新的一条加在数组最前面，页面直接按这个顺序渲染。
 */

export type LogKind = "infra" | "look" | "feature" | "image";

export interface LogEntry {
  /** YYYY-MM-DD */
  date: string;
  kind: LogKind;
  zh: { title: string; items: string[] };
  en: { title: string; items: string[] };
}

export const KIND_LABEL: Record<LogKind, { zh: string; en: string }> = {
  infra: { zh: "部署", en: "Infra" },
  look: { zh: "外观", en: "Look" },
  feature: { zh: "功能", en: "Feature" },
  image: { zh: "图片", en: "Images" },
};

export const CHANGELOG: LogEntry[] = [
  {
    date: "2026-12-13",
    kind: "look",
    zh: {
      title: "悬停效果改成渐变",
      items: [
        "标签页里鼠标移到标签上、或者在标签之间移动时，高亮颜色不再一下子切换，而是在 0.35 秒内渐渐变过去。",
        "归档页同理：鼠标移到某一行时，底色和往右挪的那一下也是慢慢过渡的。",
        "首页侧栏「最近更新」也一样，悬停的底色和标题变色都改成 0.35 秒渐变。",
      ],
    },
    en: {
      title: "Softer hover effects",
      items: [
        "On the tags page, the hover highlight now fades in and out over 0.35s instead of snapping.",
        "Same for archive rows: the background and the slight slide to the right now ease in.",
        "The home sidebar's Recent list now fades its hover background and title color over 0.35s too.",
      ],
    },
  },
  {
    date: "2026-12-13",
    kind: "look",
    zh: {
      title: "新 Logo",
      items: [
        "导航栏的 Logo 换成寿司 emoji 🍣 加两行字：上面小号的 NEO'S，下面 Buffet Infinity。",
        "寿司一直在轻轻抖，鼠标放上去抖得更快；系统开了「减少动态效果」时不抖。",
        "浏览器标签上的图标和首页个人卡片里的大图标也都换成了 🍣，卡片里那个装在一个圆角方框里，框不动，寿司在里面抖。",
        "手机上导航放不下，只显示图标。",
      ],
    },
    en: {
      title: "New logo",
      items: [
        "The nav logo is now the sushi emoji 🍣 with a two-line wordmark (a small NEO'S over Buffet Infinity).",
        "The sushi wiggles constantly and faster on hover, and stays still under Reduce Motion.",
        "The browser tab icon and the big icon on the home profile card are now 🍣 too; the card one sits in a rounded tile and wiggles inside it.",
        "On phones only the icon shows, to leave room for the nav links.",
      ],
    },
  },
  {
    date: "2026-12-12",
    kind: "infra",
    zh: {
      title: "买了一个域名",
      items: [
        "今天注册了 neonoughtsblog.com，给 Buffet Infinity 准备了自己的网址。",
        "博客搬到 buffetinfinity.neonoughtsblog.com，旧的 workers.dev 地址关掉了。",
      ],
    },
    en: {
      title: "Bought a domain",
      items: [
        "Registered neonoughtsblog.com today to give Buffet Infinity its own address.",
        "The blog now lives at buffetinfinity.neonoughtsblog.com; the old workers.dev address is switched off.",
      ],
    },
  },
  {
    date: "2026-12-11",
    kind: "feature",
    zh: {
      title: "滚轮惯性",
      items: [
        "用滚轮滚动页面时不再一格一格地跳，而是带一点轻微的减速滑到位。",
        "搜索结果、代码块、目录这些自己能滚的区域，以及打开弹窗时，仍然用浏览器原生滚动；系统开了「减少动态效果」时整个关掉。",
      ],
    },
    en: {
      title: "Wheel inertia",
      items: [
        "Scrolling with the mouse wheel now glides to a stop with a light ease instead of jumping one notch at a time.",
        "Scrollable areas (search results, code blocks, the table of contents) and open dialogs keep native scrolling, and it switches off entirely under Reduce Motion.",
      ],
    },
  },
  {
    date: "2026-12-06",
    kind: "look",
    zh: {
      title: "搜索结果高亮淡入淡出",
      items: ["鼠标或方向键在搜索结果之间移动时，高亮和左边的竖线不再一下子跳过去，旧的那条慢慢褪，新的那条慢慢亮。"],
    },
    en: {
      title: "Search highlight fades",
      items: ["Moving between search results with the mouse or arrow keys now cross-fades the highlight and its left bar instead of snapping."],
    },
  },
  {
    date: "2026-12-05",
    kind: "image",
    zh: {
      title: "万智牌文章的填充图",
      items: ["没有配图的万智牌文章，在首页方格和侧栏里会垫一张熔岩纹理的鹏洛客标志，和网络安全、Linux 那两张一样。"],
    },
    en: {
      title: "Fallback art for Magic posts",
      items: ["Magic: The Gathering posts without images now show a lava-textured planeswalker symbol in the homepage tiles and sidebar, like the Cybersecurity and Linux ones."],
    },
  },
  {
    date: "2026-12-05",
    kind: "feature",
    zh: {
      title: "开了一家餐厅",
      items: [
        "站名叫 Buffet Infinity，就新开了 /buffet，导航栏多了「餐厅」。",
        "有店面、地图、价格、菜单、饮品吧和用餐须知，地址和电话和页脚一致。",
        "店面和十八道菜、饮品配了照片，地图是手绘的 SVG，跟着明暗主题换色，路名跟着中/EN 切换。",
        "导航项变多了，手机上导航栏改成可以左右滑动，不会再把「关于」挤出屏幕。",
      ],
    },
    en: {
      title: "Opened a restaurant",
      items: [
        "The site is called Buffet Infinity, so there is now a /buffet page, linked as Restaurant in the nav.",
        "Storefront, map, prices, menu, drinks bar and house rules, with the same address and phone number as the footer.",
        "The storefront and all eighteen dishes and drinks have photos. The map is a hand-drawn SVG that follows the light and dark themes, and its street names switch with the language toggle.",
        "With one more nav item, the nav bar now scrolls sideways on phones instead of pushing About off the screen.",
      ],
    },
  },
  {
    date: "2026-11-14",
    kind: "feature",
    zh: {
      title: "文章目录",
      items: [
        "所有文章右侧多了一列短横线，顶上标着「目录」，每条代表一个标题，当前读到的那条会变成砖红色。",
        "鼠标移上去展开成标题列表，点哪个就跳到哪。手机上点横线展开。",
        "双语文章只列出当前语言的标题，切换语言时目录跟着换。",
      ],
    },
    en: {
      title: "Table of contents for posts",
      items: [
        "Every post now has a column of short lines on the right, labelled Contents, one per heading. The section you are reading turns brick red.",
        "Hover to expand it into a list of headings and click one to jump there. On phones, tap the lines to open it.",
        "Bilingual posts only list headings in the current language, and the list switches when you change language.",
      ],
    },
  },
  {
    date: "2026-11-09",
    kind: "feature",
    zh: {
      title: "同一天的文章排序修正",
      items: [
        "以前两篇文章日期相同时，先后顺序是随机的，新写的可能排在旧的下面。现在先比写作日期，再按编号，新的总在上面。",
      ],
    },
    en: {
      title: "Fixed ordering of posts from the same day",
      items: [
        "Posts sharing the same date used to appear in arbitrary order, so a newer one could end up below an older one. They are now ordered by writing date and then by number, newest first.",
      ],
    },
  },
  {
    date: "2026-10-24",
    kind: "look",
    zh: {
      title: "背景改成砖红 · 芥末黄 · 奶白三拼",
      items: [
        "照 Balatro 的配色结构改成三色：大面积砖红、漩涡里的芥末黄，中间夹着奶白细纹。色带边界比原来清楚得多，不再糊成一片。",
        "只有首页用满强度。归档、标签、关于这些字直接写在背景上的页面，背景都往纸色淡化，正文读起来不受影响。",
        "首页的毛玻璃卡片垫了一层纸色，背景透上来也看得清字。",
      ],
    },
    en: {
      title: "Background is now brick red, mustard and cream",
      items: [
        "Following Balatro's colour structure: large fields of brick red, mustard in the swirl, and thin cream streaks between them. The bands are far crisper than before instead of blurring together.",
        "Only the homepage runs at full strength. Pages where text sits directly on the background, such as the archive, tags and about pages, fade it toward the paper colour so reading is unaffected.",
        "Glass cards on the homepage now have a layer of paper colour underneath so text stays legible over the swirl.",
      ],
    },
  },
  {
    date: "2026-10-24",
    kind: "look",
    zh: {
      title: "首页卡片会跟着光标转",
      items: [
        "学 Balatro 里的小丑牌：鼠标停在首页的文章卡片上，卡面会转向光标，光标所在的位置还有一块跟着走的反光。移开后慢慢回正。",
        "宽的横行转得少，方格转得多，手感一致。触屏设备和开了「减少动态效果」的不启用。",
      ],
    },
    en: {
      title: "Homepage cards tilt toward the cursor",
      items: [
        "Borrowed from the jokers in Balatro: hover a post card on the homepage and it turns to face the cursor, with a patch of glare that follows the pointer. It eases back when you move away.",
        "Wide rows tilt less and square tiles more, so both feel the same. Disabled on touch devices and with reduced motion turned on.",
      ],
    },
  },
  {
    date: "2026-10-24",
    kind: "image",
    zh: {
      title: "列表缩略图不再被裁",
      items: [
        "首页横行、方格、侧栏「最近更新」和标签页里的封面，以前会被裁成固定比例，截图类封面和竖拍的照片两头都被切掉。现在整张图都显示出来。",
        "格子里多出来的空白，用同一张图放大模糊后垫在后面补满，不是直接留白边。以后新发的文章自动按这个方式显示。",
      ],
    },
    en: {
      title: "List thumbnails are no longer cropped",
      items: [
        "Covers on the homepage rows and tiles, the sidebar's Recent list and tag pages used to be cropped to a fixed ratio, which cut off the edges of screenshots and portrait photos. The whole image now shows.",
        "Leftover space in each frame is filled with a blurred, enlarged copy of the same image rather than a plain border. New posts get this automatically.",
      ],
    },
  },
  {
    date: "2026-10-24",
    kind: "look",
    zh: {
      title: "1.0：背景换成流动的颜料漩涡",
      items: [
        "这一版定为 1.0。",
        "全站背景换成 Balatro 主菜单那种缓慢流动、旋转的颜料漩涡，配色是奶白和黄，带一点像素颗粒感。深色模式下是琥珀和深棕。",
        "文章页的背景会安静很多，颜色往底色靠，正文读起来不受影响。系统开了「减少动态效果」时背景静止不动。",
      ],
    },
    en: {
      title: "1.0: a flowing paint-swirl background",
      items: [
        "This release is 1.0.",
        "The whole site now sits on a slowly flowing, rotating paint swirl in the style of the Balatro main menu, in cream and yellow with a touch of pixel grain. Dark mode uses amber and deep brown.",
        "Article pages get a much calmer version that leans toward the base colour, so body text stays easy to read. With reduced motion turned on, the background stays still.",
      ],
    },
  },
  {
    date: "2026-09-25",
    kind: "feature",
    zh: {
      title: "藏了一个 Windows 98 版首页",
      items: [
        "首页右下角多了一台「我的电脑」，点进去是 Win98 风格的桌面：资源管理器里列着全部文章，还有关于窗口、CD 播放器和开始菜单。",
        "窗口能拖、能最小化和最大化，文章单击选中、双击打开，和当年一样。数据和正常版完全同步。",
      ],
    },
    en: {
      title: "A hidden Windows 98 homepage",
      items: [
        "A My Computer icon now sits in the bottom-right corner of the homepage. It opens a Win98-style desktop with every post in an Explorer window, plus an About box, a CD player and a Start menu.",
        "Windows can be dragged, minimised and maximised, and posts are selected with a single click and opened with a double click, just like back then. The data stays in sync with the regular site.",
      ],
    },
  },
  {
    date: "2026-09-25",
    kind: "look",
    zh: {
      title: "代码高亮换成 One 配色",
      items: [
        "浅色代码块从 github-light 换成 one-light，深色换成 one-dark-pro。变量、函数、字符串、关键字各有各的颜色，比原来显眼得多。",
        "顺带修掉一个漏洞：以前只读了配色里的颜色，没读斜体和粗体，所以注释的斜体一直没生效。",
      ],
    },
    en: {
      title: "Code highlighting switched to the One themes",
      items: [
        "Light code blocks moved from github-light to one-light, and dark ones to one-dark-pro. Variables, functions, strings and keywords each get a distinct colour, which reads far more clearly than before.",
        "Also fixed a gap along the way: only colours were being read from the theme, not italics or bold, so italic comments never showed up.",
      ],
    },
  },
  {
    date: "2026-09-18",
    kind: "feature",
    zh: {
      title: "加了音乐板块",
      items: [
        "新开 /music，以单曲为单位，一条记曲名、艺人、出自哪张专辑、风格和一两句自己的话，按加进来的月份分组。",
        "封面和曲名链到 Spotify、Apple Music、网易云这些地方，没有嵌播放器，不引第三方脚本。没放封面的会垫一块带首字母的底。",
        "首页侧栏多一张「最近在听」小卡，显示最新三首。",
      ],
    },
    en: {
      title: "Added a music section",
      items: [
        "A new /music page, one track per entry, with the title, artist, source album, genres and a line or two of my own, grouped by the month it was added.",
        "Covers and titles link out to Spotify, Apple Music, NetEase and the like. No embedded players and no third-party scripts. Entries without a cover get a lettered placeholder tile.",
        "The homepage sidebar gained an On Rotation card showing the three most recent.",
      ],
    },
  },
  {
    date: "2026-09-15",
    kind: "feature",
    zh: {
      title: "整篇文章可以出中英两版",
      items: [
        "以前只有图注这种短句能做中英对照，长文没法整篇翻。现在正文外面套一层语言块就行，块里照常写 Markdown，切换语言时整篇换掉。",
        "有英文版的文章，正文顶上自动出现一句提示，告诉你可以切到另一种语言，中英各提示对方那版。",
      ],
    },
    en: {
      title: "Whole posts can now run in two languages",
      items: [
        "Only short things like photo captions could be bilingual before. A post body can now be wrapped in a language block, with normal Markdown inside, and the whole thing swaps when you change language.",
        "Posts that have a translation get an automatic line at the top of the body pointing at the other version.",
      ],
    },
  },
  {
    date: "2026-09-15",
    kind: "feature",
    zh: {
      title: "正文可以插旁注浮窗",
      items: [
        "正文里点一个带虚线的词，跳出一个毛玻璃浮窗放补充内容，看完按 Esc 或点旁边就关掉，不用离开文章。适合放那种展开写会打断主线、但又不想砍掉的背景材料。",
        "旁注的正文其实一直在页面 DOM 里，只是平时藏着，所以站内搜索照样能搜到里面的内容。",
      ],
    },
    en: {
      title: "Side notes in a popover",
      items: [
        "Clicking a dashed term in a post opens a frosted-glass panel with supplementary material. Press Escape or click outside to dismiss it without leaving the article. Good for background that would derail the main thread but is worth keeping.",
        "The note text stays in the page DOM and is only hidden visually, so site search still finds what is inside it.",
      ],
    },
  },
  {
    date: "2026-09-15",
    kind: "look",
    zh: {
      title: "竖构图的照片不再高过一屏",
      items: [
        "正文图加了 82vh 的高度上限。之前竖图按栏宽算出来有 1059px 高，比屏幕还高，一张照片要滚两下才过得去。",
        "横图本来就不到这个高度，看起来没有变化。只会缩小不会放大，和原来「该多大就多大」的规矩不冲突。",
        "终结者那篇从 16 屏缩到 12 屏。",
      ],
    },
    en: {
      title: "Portrait photos now fit on one screen",
      items: [
        "Body images are capped at 82vh. A portrait photo at full column width came out 1059px tall, taller than the window, so you could never see one whole photo at once.",
        "Landscape photos were already shorter than that and look unchanged. The cap only shrinks, never enlarges, so it does not conflict with the no-upscaling rule.",
        "The Terminator post went from 16 screens down to 12.",
      ],
    },
  },
  {
    date: "2026-09-14",
    kind: "look",
    zh: {
      title: "没有封面的文章垫一张图",
      items: [
        "首页方格和侧栏里没有配图的文章，以前只放一行标签文字，现在按标签垫一张图。目前 Cybersecurity 和 Linux 两类有。",
        "填充图的白底在导入前抠掉了，透明背景，深浅两套主题都能直接用。",
      ],
    },
    en: {
      title: "Artwork for posts without a cover",
      items: [
        "Posts with no image used to show just a line of tag text in the homepage tiles and the sidebar. They now fall back to per-tag artwork, currently for Cybersecurity and Linux.",
        "The white backgrounds were keyed out before import, so the transparent artwork works in both light and dark themes.",
      ],
    },
  },
  {
    date: "2026-09-14",
    kind: "image",
    zh: {
      title: "正文图片按屏幕挑尺寸",
      items: [
        "每张正文图现在出 880、1320、1760 和原尺寸四档，浏览器按自己的屏幕挑一档下载，不再是所有人都下最大的那张。",
        "图多的文章流量降了一半以上，铁血那篇滚动浏览从 36MB 降到 14.4MB，手机上单张从 5.2MB 降到 0.46MB。",
        "屏幕上的显示尺寸和清晰度都没变，点开看大图仍然加载原尺寸。",
      ],
    },
    en: {
      title: "Body images sized to the screen",
      items: [
        "Each body image now ships in four sizes (880, 1320, 1760 and full). The browser picks one that fits its screen instead of everyone downloading the largest.",
        "Image-heavy posts dropped by more than half. Scrolling the Predator post went from 36MB to 14.4MB, and a single image on a phone from 5.2MB to 0.46MB.",
        "On-screen size and sharpness are unchanged, and the lightbox still loads the full-resolution file.",
      ],
    },
  },
  {
    date: "2026-09-11",
    kind: "feature",
    zh: {
      title: "加了这个更新日志",
      items: [
        "就是你正在看的这一页。只记这个站本身的改动，发文章不算，那些在归档里。",
        "入口在关于页「关于这个站」下面。",
      ],
    },
    en: {
      title: "Added this changelog",
      items: [
        "The page you are reading. It only tracks changes to the site itself. New posts are not listed here, they live in the archive.",
        "Linked from the about page under About this site.",
      ],
    },
  },
  {
    date: "2026-09-11",
    kind: "feature",
    zh: {
      title: "一篇文章记两个日期",
      items: [
        "加了个内部字段 posted，只记真正动笔写的日期，页面上任何地方都不显示。",
        "文章标注的日期继续是照片的拍摄日期，首页侧栏的「最近更新」改成按 posted 排，所以一篇写于今天、拍于上个月的文章会排在最前面，但显示的还是上个月。",
      ],
    },
    en: {
      title: "Two dates per post",
      items: [
        "Added an internal posted field that records when a post was actually written. It never appears on the page.",
        "The date shown on a post is still when the photo was taken. Recent in the homepage sidebar now sorts by posted, so something written today about last month's purchase sits at the top while still showing last month's date.",
      ],
    },
  },
  {
    date: "2026-09-10",
    kind: "look",
    zh: {
      title: "重写关于页",
      items: [
        "改成左右两栏，左边放头像、统计和运行日期。",
        "运行天数在浏览器里现算，不重新部署也会跟着往上涨。",
        "导航栏的站名点回首页，正文里的 Neo 链接加上悬浮变色。",
      ],
    },
    en: {
      title: "Rewrote the about page",
      items: [
        "Split into two columns, with the avatar, counters and timeline on the left.",
        "The running day count is computed in the browser, so it keeps climbing without a redeploy.",
        "The site name in the nav goes back to the homepage, and the Neo links now change colour on hover.",
      ],
    },
  },
  {
    date: "2026-09-08",
    kind: "feature",
    zh: {
      title: "首页重做，加搜索",
      items: [
        "首页换成侧栏加横向文章行的布局，靠后的文章压成方格，页面不会拉得太长。",
        "列表页的封面没写的话，自动取正文里第一张图。",
        "加了全站搜索，索引在构建时生成，标题、标签和正文都能搜，支持键盘上下选择和回车打开。",
      ],
    },
    en: {
      title: "New homepage, plus search",
      items: [
        "The homepage is now a sidebar next to wide post rows, with older posts collapsed into tiles so the page stays short.",
        "When a post has no cover, the first image in its body is used instead.",
        "Added site-wide search. The index is built at deploy time and covers titles, tags and body text, with arrow keys and enter to navigate.",
      ],
    },
  },
  {
    date: "2026-09-07",
    kind: "image",
    zh: {
      title: "HEIC 转换脚本",
      items: [
        "写了个脚本把相机和手机拍的 HEIC 转成无损 WebP，分辨率保持原样，一个像素都不缩。",
        "修掉了转换过程里 EXIF 方向丢失、照片躺倒的问题。",
      ],
    },
    en: {
      title: "HEIC conversion script",
      items: [
        "A script that converts HEIC files from the camera and phone into lossless WebP at their original resolution, with no downscaling.",
        "Fixed photos coming out sideways because EXIF orientation was lost during conversion.",
      ],
    },
  },
  {
    date: "2026-09-06",
    kind: "feature",
    zh: {
      title: "界面双语",
      items: [
        "导航栏加了 中 | EN 切换，界面文案和所有文章标题都有英文版。",
        "有英文正文的文章打上 EN 标记，切到英文时弹窗说明翻译覆盖到哪一步。",
      ],
    },
    en: {
      title: "Bilingual interface",
      items: [
        "A 中 | EN switch in the nav. Every interface string and every post title has an English version.",
        "Posts with a full English body carry an EN badge, and switching to English explains how far the translation goes.",
      ],
    },
  },
  {
    date: "2026-08-30",
    kind: "image",
    zh: {
      title: "图片按真实像素显示",
      items: [
        "正文图不再强制拉满容器宽度。小图就按自己的尺寸显示，绝不放大，不会糊。",
        "构建时的压缩质量提到 95，最大边放宽到 3840，点开可以看大图。",
      ],
    },
    en: {
      title: "Images render at their real size",
      items: [
        "Body images no longer stretch to fill the column. A small image stays small rather than being upscaled into mush.",
        "Build-time quality raised to 95 and the long edge cap raised to 3840, so the lightbox has something to show.",
      ],
    },
  },
  {
    date: "2026-08-29",
    kind: "look",
    zh: {
      title: "代码块跟着主题走",
      items: [
        "代码块改成毛玻璃，深浅两套配色可以单独切换，不跟页面主题绑死。",
        "正文支持 Obsidian 的 ==高亮== 写法。",
      ],
    },
    en: {
      title: "Themed code blocks",
      items: [
        "Code blocks are frosted glass now, and their light or dark syntax colours can be switched independently of the page theme.",
        "Body text supports Obsidian's ==highlight== syntax.",
      ],
    },
  },
  {
    date: "2026-08-27",
    kind: "look",
    zh: {
      title: "定下现在这套外观",
      items: [
        "站名改成 Neo's Buffet Infinity，配上握寿司 favicon 和一套餐厅信息。",
        "外观试过一版 Frutiger Aero，最后定在现在这套复古暖色板。",
      ],
    },
    en: {
      title: "Settled on the current look",
      items: [
        "Renamed to Neo's Buffet Infinity, with a nigiri favicon and a set of restaurant details to match.",
        "Tried a Frutiger Aero pass first, then settled on the retro warm palette that is here now.",
      ],
    },
  },
  {
    date: "2026-08-26",
    kind: "infra",
    zh: {
      title: "建站，从 Flask 搬到 Astro",
      items: [
        "旧站是用 Flask 手写的，每篇文章一个路由。文章和图片全部迁到 Astro，一篇都没丢。",
        "部署到 Cloudflare，推代码就自动构建上线。",
        "修掉线上图片全部 404 的问题，原因是构建跑成了服务端模式而不是静态站。",
        "旧笔记里的真实 IP 和密码换成了文档用的占位值。",
      ],
    },
    en: {
      title: "Built the site, moved off Flask",
      items: [
        "The old site was hand-written in Flask, one route per post. Every post and image was migrated to Astro with nothing lost.",
        "Deployed on Cloudflare. Pushing code builds and ships it.",
        "Fixed every image 404ing in production. The build was running in server mode instead of producing a static site.",
        "Real IPs and passwords in the old notes were replaced with documentation placeholders.",
      ],
    },
  },
];
