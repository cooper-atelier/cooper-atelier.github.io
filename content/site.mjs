// ---------------------------------------------------------------------------
//  Site content — single source of truth.
//  Edit this file, then run `node tools/build.mjs` to regenerate all pages.
//  Every visible string exists in English (en) and Chinese (zh).
// ---------------------------------------------------------------------------

export const site = {
  url: 'https://cooper-atelier.github.io',
  name: { en: 'Cooper — Zhengyuan Gao', zh: '高政鸢 Cooper' },
  title: {
    en: 'Cooper — Zhengyuan Gao | Art & Mysticism',
    zh: '高政鸢 Cooper | 艺术与神秘主义',
  },
  description: {
    en: 'Home page of Cooper (Zhengyuan Gao): paintings, generative works, essays and research on art, mysticism and others.',
    zh: '高政鸢（Cooper）的主页：绘画、生成艺术、随笔，以及关于艺术、神秘主义与其他的研究。',
  },
  email: 'cooper-gao@outlook.com',
  social: [
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/dinosaur.a1/' },
    { id: 'zhihu', label: 'Zhihu · Cooper的清谈', url: 'https://www.zhihu.com/people/cooper-31-59' },
    { id: 'mail', label: 'Email', url: 'mailto:cooper-gao@outlook.com' },
  ],
  copyright: {
    en: '© 2023–2026 Cooper — An artist with multiple purposes. All Rights Reserved.',
    zh: '© 2023–2026 Cooper — 一个多重目的的艺术家. 保留所有权利。',
  },
};

export const nav = {
  home: { en: 'Home', zh: '首页' },
  projects: { en: 'Projects', zh: '项目' },
  research: { en: 'Writing & Research', zh: '写作与研究' },
  about: { en: 'Bio & Links', zh: '介绍 & 链接' },
  langSwitch: { en: '中', zh: 'EN' },
  langSwitchTitle: { en: '切换到中文', zh: 'Switch to English' },
  menu: { en: 'Menu', zh: '菜单' },
  close: { en: 'Close', zh: '关闭' },
  skip: { en: 'Skip to content', zh: '跳到主要内容' },
};

export const ui = {
  scroll: { en: 'Scroll', zh: '向下' },
  current: { en: 'Current Projects', zh: '当前的项目' },
  past: { en: 'Past Projects', zh: '过往的项目' },
  research: { en: 'Writing & Research', zh: '写作与研究' },
  writing: { en: 'Writing', zh: '写作' },
  researchPapers: { en: 'Research', zh: '研究' },
  papers: { en: 'Papers', zh: '论文' },
  teaching: { en: 'Some Past Curriculum Documents', zh: '一些以前的教学材料' },
  positions: { en: 'Positions', zh: '任职' },
  interests: { en: 'Current interests', zh: '目前的兴趣' },
  live: { en: 'Updated on Zhihu', zh: '在知乎持续更新' },
  viewResearch: { en: 'All writing & research', zh: '查看全部写作与研究' },
  alsoResearch: { en: 'Papers, essays and teaching materials', zh: '论文、随笔与教学材料' },
  alsoProjects: { en: 'Paintings and generative works', zh: '绘画与生成艺术' },
  news: { en: 'News', zh: '消息' },
  viewAll: { en: 'View all projects', zh: '查看全部项目' },
  openProject: { en: 'Open project', zh: '进入项目' },
  readColumn: { en: 'Read the column on Zhihu', zh: '在知乎阅读专栏' },
  recentEssays: { en: 'Recent essays', zh: '近期文章' },
  ongoing: { en: 'Ongoing', zh: '进行中' },
  external: { en: 'External', zh: '外部链接' },
  all: { en: 'All', zh: '全部' },
  backHome: { en: 'Back to home', zh: '返回首页' },
  backProjects: { en: 'All projects', zh: '全部项目' },
  next: { en: 'Next', zh: '下一个' },
  prev: { en: 'Previous', zh: '上一个' },
  works: { en: 'Works', zh: '作品' },
  galleryHint: { en: 'Click an image to enlarge · ← → to navigate · Esc to close', zh: '点击图片放大 · ← → 切换 · Esc 关闭' },
  cv: { en: 'CV (version: 2024.10)', zh: '简历（版本：2024.10）' },
  cvDownload: { en: 'Download PDF', zh: '下载 PDF' },
  links: { en: 'Links', zh: '链接' },
  academic: { en: 'Research homepage', zh: '研究主页' },
  notFoundTitle: { en: 'Nothing here — the page has drifted out of orbit.', zh: '这里什么也没有——页面已经漂出轨道。' },
  notFoundLink: { en: 'Return home', zh: '返回首页' },
};

export const home = {
  heroImage: 'images/Welcome2.jpeg',
  heroTitle: { en: 'Welcome', zh: '欢迎' },
  heroQuote: {
    en: 'A purpose of arts is in the quest of the forces shaping our future.',
    zh: '我们需要艺术来想象我们的未来。',
  },
  heroMeta: {
    en: 'Art & Mysticism',
    zh: '艺术与神秘主义',
  },
  pages: {
    projectsHero: 'images/project.jpeg',
    projectsTitle: { en: 'Projects', zh: '项目' },
    aboutHero: 'images/bio.jpg',
    aboutTitle: { en: 'Short Biography', zh: '简单的介绍' },
    researchTitle: { en: 'Writing & Research', zh: '写作与研究' },
  },
};

// ---------------------------------------------------------------------------
//  Projects
//  status: 'current' | 'past'
//  kind:   short label shown as a tag
//  href:   external link (optional). Otherwise `page` is used (project/<slug>.html)
//  cover:  card image (or `coverSvg` for a generated vector cover)
// ---------------------------------------------------------------------------
export const projects = [
  {
    slug: 'math-mysticism',
    status: 'current',
    ongoing: true,
    kind: { en: 'Writing · Zhihu column', zh: '写作 · 知乎专栏' },
    // `{n}` 会被 build.mjs 替换：优先用 content/zhihu.json 里同步到的总数，
    // 否则用下面的 essayCount 后备值。
    period: { en: '{n} essays · ongoing', zh: '已更新 {n} 篇 · 持续写作' },
    essayCount: 25,
    title: { en: 'Mathematical Mysticism', zh: '数学神秘主义' },
    summary: {
      en: 'A Zhihu column on the mathematical mysticism. Some selective essays (in Chinese) below.',
      zh: '一个关于数学神秘主义的知乎专栏。下面是一些近期的文章。',
    },
    href: 'https://www.zhihu.com/column/c_2080690586630230647',
    coverSvg: 'elliptic',
    essays: [
      { title: '重整化与有效性的一些思考', url: 'https://zhuanlan.zhihu.com/p/2109294649215145347' },
      { title: '关于核函数的一种本体论', url: 'https://zhuanlan.zhihu.com/p/2106748972832499144' },
      { title: '守恒的隐秘秩序：哈密顿、能量与椭圆', url: 'https://zhuanlan.zhihu.com/p/2104222109174068563' },
      { title: '想象的周期——虚数与双周期', url: 'https://zhuanlan.zhihu.com/p/2094107519752975556' },
      { title: '椭圆与折中主义', url: 'https://zhuanlan.zhihu.com/p/2091630460413784966' },
      { title: '多面体在数学与艺术中的“神秘”作用', url: 'https://zhuanlan.zhihu.com/p/2089119342705239665' },
    ],
  },
  {
    slug: 'art-mysticism-science',
    status: 'past',
    kind: { en: 'Writing · Essay series', zh: '写作 · 随笔系列' },
    period: { en: 'Since June 2025', zh: '自 2025 年 6 月起' },
    title: { en: 'Art · Mysticism · Science', zh: '艺术 · 神秘主义 · 科学' },
    summary: {
      en: 'A writing series tracing the deep-rooted connections between art, mysticism, and science.',
      zh: '这是一个深入探索艺术、神秘主义与科学之间潜在联系的写作系列，随笔式记录思考路径。',
    },
    description: {
      en: 'Art · Mysticism · Science is an informal essay series that explores the foundational interrelations between these three domains. Approaching the subject from philosophy, perception, history, and systems theory, it follows a non-linear path—thinking while walking, pausing at intersections.',
      zh: '《艺术·神秘主义·科学》是一系列的随笔式文章，打算从根本层面探索这三者内在联系。我试图从哲学、感知、历史及系统理论等多角度切入，理解它们如何构成一种交错的知识结构。最终希望能在不断偏移与重组中，勾勒出一种新的理解模型。',
    },
    href: 'https://mp.weixin.qq.com/mp/appmsgalbum?action=getalbum&__biz=Mzg3NTc3MDQ4NA==&scene=2&album_id=4022992235011653632',
    cover: 'images/index/Noodlarianism_index.jpeg',
  },
  {
    slug: 'pi-writing-agent',
    status: 'past',
    kind: { en: 'AI · Demo', zh: 'AI · Demo' },
    period: { en: '2025', zh: '2025' },
    title: { en: 'Pi-Writing-Agent', zh: 'Pi-Writing-Agent' },
    summary: {
      en: 'My 1st AI demo for NCC hackathon.',
      zh: '我的第一个 AI demo 产品，带着它参加了 NCC 的黑客松／创客松。',
    },
    href: 'https://cooper-atelier.github.io/pi-writing-agent/',
    hrefZh: 'https://cooper-atelier.github.io/ncc-demo-day/',
    cover: 'images/index/writing-agent-index.jpg',
  },
  {
    slug: 'trips',
    status: 'past',
    kind: { en: 'Painting', zh: '绘画' },
    period: { en: 'Since July 2024', zh: '自 2024 年 7 月起' },
    title: { en: 'Surrealistic Trips in Eastern China', zh: '江浙沪超现实游记' },
    summary: {
      en: 'This series documents my various observations and experiences during my travels in Jiangsu, Zhejiang, and Shanghai in 2024.',
      zh: '这个系列是记录我 2024 年在江浙沪旅游时的种种见闻。',
    },
    page: 'project/trips.html',
    cover: 'images/index/Wuxi_nanchang_index.JPG',
    hero: 'images/index/Wuxi_nanchang_index_black.JPG',
    layout: 'grid',
    columns: 2,
    gallery: [
      { src: 'images/project/citytrip/quzhou_s.JPG', caption: 'Quzhou — Shennong temple and southern confucianism, acrylic, 50cm x 75cm on watercolour paper, 2024' },
      { src: 'images/project/citytrip/jinghua_s.JPG', caption: 'Jinhua — Funerary utensils, acrylic, 50cm x 75cm on watercolour paper, 2024' },
      { src: 'images/project/citytrip/shaoxing1_s.JPG', caption: 'Shaoxing — mysterious calligraphy, acrylic, 50cm x 75cm on watercolour paper, 2024' },
      { src: 'images/project/citytrip/shaoxing2_s.JPG', caption: "Shaoxing — calligraphy in King's tomb, 75cm x 50cm on watercolour paper, 2024" },
      { src: 'images/project/citytrip/Wuxi_nanchang_s.JPG', caption: 'Wuxi — a splitting southern-Zen-temple plaza, acrylic, 200cm x 170cm on canvas, 2024' },
      { src: 'images/project/citytrip/Wuxi_ClayFigures_s.JPG', caption: 'Wuxi — Clay figures and blind Daoist musician, 170cm x 200cm on canvas, 2024' },
    ],
  },
  {
    slug: 'cosmos',
    status: 'past',
    kind: { en: 'Generative · p5.js', zh: '生成艺术 · p5.js' },
    period: { en: '2025', zh: '2025' },
    title: { en: 'The Cosmic Ricercar', zh: '宇宙赋格' },
    summary: {
      en: "Inspired by the exquisite structure of Bach's Ricercar a 3, the Cosmic Ricercar uses diverse nebular spiral forms as its foundation to build a triadic dynamic.",
      zh: '汲取星云千姿百态的螺旋形态为灵感，以螺旋曲线勾勒主题的演进路径，融入噪点与时间的流动，最终回归于循环。',
    },
    description: {
      en: "In music, a fugue is based on a concise theme, initially presented by one voice, and subsequently developed continuously through imitation by other voices. The Cosmic Ricercar, drawing upon the diverse forms of nebular genesis, uses spiral curves as the theme's trajectory, incorporating noise and time-evolving distortions to drive the initial form through constant variation and evolution, ultimately returning in a cycle.",
      zh: '音乐中的赋格以一个简短的主题为基础，先由一个声部奏出，随后通过其他声部的模仿，使主题不断发展。宇宙赋格汲取星云千姿百态的螺旋形态为灵感。通过螺旋曲线勾勒主题的演进路径，并融入噪点和扭曲的时间流动，最初的形态得以持续变幻与演化，最终又回归于循环之中。',
    },
    page: 'project/cosmos.html',
    cover: 'images/index/cosmos_index/zhen_index.jpg',
    hero: 'images/index/cosmos_index.jpg',
    layout: 'trigram',
    movements: [
      { id: 'zhen', glyph: '震', name: 'Shake', title: 'Almost aligned arms', titleZh: '即将校准的臂旋', cover: 'images/index/cosmos_index/zhen_index.jpg' },
      { id: 'xun', glyph: '巽', name: 'Diffuse', title: 'Slender curves begin to part', titleZh: '弧光渐次绽开', cover: 'images/index/cosmos_index/xun_index.jpg' },
      { id: 'kan', glyph: '坎', name: 'Gradient', title: 'The stars obey a winding call', titleZh: '缠绕的召引', cover: 'images/index/cosmos_index/kan_index.jpg' },
      { id: 'li', glyph: '離', name: 'Radiance', title: 'In loops that hesitate', titleZh: '犹疑的环套', cover: 'images/index/cosmos_index/li_index.jpg' },
      { id: 'kun', glyph: '坤', name: 'Field', title: 'The heart of stirring', titleZh: '搅动的心', cover: 'images/index/cosmos_index/kun_index.jpg' },
      { id: 'qian', glyph: '乾', name: 'Heaven', title: 'Blooming helix', titleZh: '螺旋漫溢', cover: 'images/index/cosmos_index/qian_index.jpg' },
      { id: 'dui', glyph: '兌', name: 'Reflection', title: 'The form forgets its symmetry', titleZh: '忘却对称', cover: 'images/index/cosmos_index/dui_index.jpg' },
      { id: 'gen', glyph: '艮', name: 'Still', title: 'Perpendicular explosions', titleZh: '垂直的焰火', cover: 'images/index/cosmos_index/gen_index.jpg' },
    ],
  },
  {
    slug: 'neo',
    status: 'past',
    kind: { en: 'Painting', zh: '绘画' },
    period: { en: 'February 2024 – February 2025', zh: '2024 年 2 月 – 2025 年 2 月' },
    title: { en: 'Neo-Sino Mysticism Series', zh: '新中式神秘主义系列' },
    summary: {
      en: 'The series aims to construct abstract mystic models using images and symbols, refining their parameters to explore deeper meanings.',
      zh: '运用图像和符号建立抽象的神秘主义模型，并调制模型参数，以探索更深层的意义。',
    },
    description: {
      en: 'The series aims to construct abstract mystic models using images and symbols, refining their parameters to explore deeper meanings. Through visual art, this series explores and presents the application and significance of mysticism in contemporary society. By fusing ancient symbols with modern geometric forms, it creates a new visual language. The abstract mystic painting models will showcase the relationships and interactions between various mystical elements, allowing viewers to perceive the pathways and nodes of energy flow between symbols. By adjusting various "parameters" of the models, the works attempt to explore and reveal the effects and significance of different mystical elements, examining their influence on broader societal concepts.',
      zh: '这个系列致力于运用图像和符号来建立抽象的神秘主义模型和调制模型参数。通过视觉艺术的形式，探索和展示神秘主义在现代社会中的应用和意义。系列结合古代符号与现代图形，创造出新的视觉语言。抽象的神秘主义绘画模型将向观众展示各种神秘元素之间的关系和互动，从而能让观众体会符号之间的能量流动的路径和节点。通过调整模型的各种“参数”，作品尝试探索和展示不同的神秘元素的效果和意义，观察其对整体社会概念的影响。',
    },
    page: 'project/neo.html',
    cover: 'images/index/Contemporary-china_index.JPG',
    hero: 'images/project/neomyth/Contemporary-china_s.JPG',
    layout: 'stage',
    gallery: [
      { video: 'images/project/neomyth/archtype.mp4', poster: 'images/project/neomyth/archtype-poster.jpg', caption: 'Archetype, acrylic, 300cm x 100cm on canvas, 2024' },
      { src: 'images/project/neomyth/Contemporary-china_s.JPG', caption: 'Contemporary china — with a lowercase “c”, acrylic, 200cm x 170cm on canvas, 2024' },
      { src: 'images/project/neomyth/ModelSpecification_s.JPG', caption: 'An imagery mystical-model, acrylic, 200cm x 170cm on canvas, 2024' },
      { src: 'images/project/neomyth/Altar.jpg', caption: 'To the Brave New Altar, acrylic, 200cm x 180cm on canvas, 2024' },
      { src: 'images/project/neomyth/regressionVarOne.jpg', caption: 'Regression on “Reimagining series” with variable 1, acrylic, 500cm x 170cm on canvas, 2024' },
      { src: 'images/project/neomyth/regressionVarTwo.JPG', caption: 'Regression on “Reimagining series” with variable 2, acrylic, 500cm x 170cm on canvas, 2024' },
    ],
  },
  {
    slug: 'books',
    status: 'past',
    kind: { en: 'Novels · Painting', zh: '小说 · 绘画' },
    period: { en: '2021–2023', zh: '2021–2023' },
    title: { en: 'Noodlarianism and Culchemy', zh: '面条主义与炼屁术' },
    summary: {
      en: 'Historical and philosophical satires. Also you can find thematic paintings.',
      zh: '我的小说《面条主义》与《炼屁术》是有关哲学与政治的讽刺小说。',
    },
    description: {
      en: 'My satirical novels Noodlarianism and Culchemy. The paintings are dedicated to depicting the various mystical episodes described in the novels, creating the enigmatic atmosphere of the fictional organizations and reflecting their core tenets.',
      zh: '我的小说《面条主义》与《炼屁术》是有关哲学与政治的讽刺小说。与之相关的绘画作品则致力于勾勒小说中描写的各种神秘主义实践，营造出小说中神秘组织的氛围感和映射它们的宗旨。',
    },
    page: 'project/books.html',
    cover: 'images/index/towardsCul_index.jpeg',
    hero: 'images/project/bookcover/Noodlarianism_s.jpeg',
    layout: 'stage',
    gallery: [
      { src: 'images/project/bookcover/Noodlarianism_s.jpeg', caption: 'Impression of Noodlarianism, acrylic, 40cm x 60cm on canvas, 2022', link: { url: 'https://www.amazon.com/dp/B0BYRPR54M', label: 'Explore the book “Noodlarianism”' } },
      { src: 'images/project/bookcover/towardsCulPrint_s.jpeg', caption: 'Towards the Cul — No.3, 80cm x 60cm on canvas, 2022', link: { url: 'https://www.amazon.com/dp/B0BYRTKTPW', label: 'Explore the book “Culchemy”' } },
      { src: 'images/project/bookcover/VesicaPiscis_s.jpeg', caption: 'Vesica Piscis, acrylic, 40cm x 25cm on paper, 2022' },
      { src: 'images/project/bookcover/TowardCul1_s.jpeg', caption: 'Towards the Cul — No.1, acrylic, 40cm x 60cm on paper, 2022' },
      { src: 'images/project/bookcover/incarnation_s.jpeg', caption: 'Awaiting incarnation, acrylic, 40cm x 60cm on canvas, 2022' },
    ],
  },
  {
    slug: 'reimagine',
    status: 'past',
    kind: { en: 'Painting', zh: '绘画' },
    period: { en: 'April – August 2023', zh: '2023 年 4 月 – 8 月' },
    title: { en: 'Reimagining Series', zh: '重新想象系列' },
    summary: {
      en: 'This collection is devoted to reinterpreting various traditional Chinese mystical elements.',
      zh: '对各种中式神秘元素的重新刻画，以现代元素替代传统符号。',
    },
    description: {
      en: 'This collection is devoted to reinterpreting various traditional Chinese mystical elements. By substituting traditional symbols with modern motifs and reconfiguring their arrangements and combinations, it aims to evoke fresh meanings within a contemporary visual context. Additionally, through the creation of new narratives, the series seeks to envision novel functions and roles for these mystical symbols within an imaginative and boundless setting.',
      zh: '这个系列致力于对各种中式神秘元素的重新刻画。用现代元素替代传统符号、重新设计神秘元素的排列和组合，使它们在新的视觉环境中产生不同的意义。同时，通过创造新的符号关系，这个系列希望在天马行空的背景下想象出神秘符号不一样的功能与作用。',
    },
    page: 'project/reimagine.html',
    cover: 'images/index/NewNetherworld_index.jpeg',
    hero: 'images/project/reimagine/NewNetherworld_s.jpeg',
    layout: 'stage',
    gallery: [
      {
        src: 'images/project/reimagine/NewNetherworld_s.jpeg',
        caption: 'Inferno in the new age, acrylic, 130cm x 100cm on canvas, 2023',
        note: 'The artwork portrays a surreal journey, leading the traveller into a labyrinth of conflicting characters and ideas. Several entities block the way forward, causing confusion and despair. The traveller encounter a lady among naked souls who invites the traveller to create stories of the Inferno. They discuss transforming the realm with love, challenging traditional notions of punishment and justice, ultimately envisioning an Inferno where passion and erotic love reign, offering eternal ecstasy and a new understanding of divine justice.',
      },
      {
        src: 'images/project/reimagine/parliament_s.jpeg',
        caption: 'Infernal parliament in the East, acrylic, 130cm x 110cm on canvas, 2023',
        note: 'This piece illustrates the disputes among different factions in purgatory over the parliamentary system and its influence on the underworld. The “Immortals” with their wisdom, provide the basis for decision-making, while the Lower House represents ordinary souls, conveying the will of the masses. The purpose of the parliament is to regulate and channel the passions and desires associated with “false love” in hell, emphasizing the eternal nature of such mad love, ensuring it can evoke intense longing and unleash overwhelming emotional energy.',
      },
      {
        src: 'images/project/reimagine/Dance_s.jpeg',
        caption: 'Infernal dance — Permutation, acrylic, 170cm x 110cm on canvas, 2023',
        note: 'The artwork depicts a manifesto advocating the "infernal dance," a revolutionary method of releasing passionate energy through dance. This dance, similar to nuclear fission, unleashes immense physical and emotional energy by bringing together diverse partners. It challenges societal norms, especially patriarchal constraints, and fosters a sense of community and shared exploration of love. The dance floor becomes a laboratory for testing and experiencing desires, with strategic movements, light, and music enhancing the experience. By continuously swapping partners, dancers gain diverse perspectives, promoting inclusivity and collective liberation. The infernal dance symbolizes a rebellion against rigid structures, celebrating free and passionate love.',
      },
      {
        src: 'images/project/reimagine/headingforward_s.jpeg',
        caption: 'Heading forward, acrylic, 170cm x 110cm on canvas, 2023',
        note: 'A purgatorial structure designed to drive desires through cyclical illusions.',
      },
      {
        src: 'images/project/reimagine/bleuFlames_s.jpeg',
        caption: 'Bleu combustion, acrylic, 160cm x 120cm on canvas, 2023',
        note: 'The artwork depicts a proposal for using incomplete combustion with methane to create symbolic blue flames in the Inferno project. These "bleu flames" mimic the heavenly blue flames but are achieved without high temperatures or complete combustion. Methane represents materialistic desires and fragmented spirits, transforming human passions and irrational relationships into a powerful visual metaphor. The flames symbolize intense, transformative energy within the Inferno. The symbolic presence of blue flames creates an immersive experience that explores human emotions and desires.',
      },
    ],
  },
  {
    slug: 'summer',
    status: 'past',
    kind: { en: 'Painting · Daily', zh: '绘画 · 日常' },
    period: { en: 'June – August 2023', zh: '2023 年 6 月 – 8 月' },
    title: { en: 'Summer Days', zh: '夏天的日常' },
    summary: {
      en: 'During the peak of summer (2023), document the everyday moments around me.',
      zh: '在盛夏时节，记录每天周遭的事物。',
    },
    page: 'project/summer.html',
    cover: 'images/index/daily_index.jpeg',
    hero: 'images/index/daily_index_black.jpeg',
    layout: 'grid',
    columns: 4,
    note: { en: 'All on 19cm x 26 cm watercolour paper, acrylic.', zh: '全部为 19cm x 26cm 水彩纸，丙烯。' },
    gallery: Array.from({ length: 42 }, (_, i) => ({ src: `images/project/daily/${i + 1}_s.jpeg` })),
  },
  {
    slug: 'misc',
    status: 'past',
    kind: { en: 'Painting', zh: '绘画' },
    period: { en: '2022–2023', zh: '2022–2023' },
    title: { en: 'Miscellaneous Works (2022–23)', zh: '零碎的作品 (2022–23)' },
    summary: { en: 'Some improvisational works.', zh: '一些即兴的思考。' },
    page: 'project/misc.html',
    cover: 'images/index/RB_index.jpg',
    hero: 'images/index/RB_index_black.jpg',
    layout: 'grid',
    columns: 2,
    gallery: [
      { src: 'images/project/misc/micro-macro_s.jpg', caption: 'Micro- and Macrocosm in China, acrylic, 120cm x 90cm on canvas, 2023' },
      { src: 'images/project/misc/VisitWuXia_s.jpeg', caption: 'A visit to the wuxia village — black county, acrylic, 90cm x 60cm on canvas, 2023' },
      { src: 'images/project/misc/RB_s.jpg', caption: 'Pottering around in an imaginary world, acrylic, 90cm x 60cm on canvas, 2023' },
      { src: 'images/project/misc/figures_exp_s.jpeg', caption: 'Indistinct figures and their masks, acrylic, 60cm x 100cm on canvas, 2023' },
      { src: 'images/project/misc/neutral_s.jpeg', caption: 'The facial structure of a female figure, acrylic, 25cm x 25cm on canvas, 2023' },
      { src: 'images/project/misc/HolyIntestine_s.jpeg', caption: 'Holy Intestine, acrylic, 80cm x 60cm on canvas, 2022' },
    ],
  },
  {
    slug: 'project-xxii',
    status: 'past',
    kind: { en: 'External', zh: '外部项目' },
    period: { en: 'Archive', zh: '归档' },
    title: { en: 'Project XXII', zh: 'Project XXII' },
    summary: { en: '', zh: '' },
    href: 'https://zhengyuan-gao.github.io/project-XXII/',
    cover: 'images/index/ProjectXXII-img_index.jpeg',
  },
];

// Standalone video page (linked from News).
export const residencyVideo = {
  slug: 'residencyvideo',
  src: 'images/project/wechat/ResidencyVideo.mp4',
  poster: 'images/project/wechat/ResidencyVideo-poster.jpg',
  title: {
    en: 'Arts-Residency Exhibition (Hotchpotch Experiment) — Interview',
    zh: '上海艺河湾驻留项目微型个展（乱炖实验）与采访',
  },
};

// ---------------------------------------------------------------------------
//  News
// ---------------------------------------------------------------------------
export const news = [
  {
    year: '2026',
    items: [
      {
        text: {
          en: "Participated in the NCC's Hackathon event held in Yixian County, Huangshan.",
          zh: '参加了 NCC 在黄山黟县举办的创客松',
        },
        links: [{ label: { en: 'Read More (in Chinese)', zh: '大会纪录' }, url: 'https://mp.weixin.qq.com/s/rBIpOi-r3Cmi2sz8HsflgQ' }],
      },
    ],
  },
  {
    year: '2025',
    items: [
      {
        text: {
          en: "Contributing to the curation and drafting the preface for Annie Chen's solo exhibition",
          zh: '作为策展团队成员，参与了好友陈泽慧的个展，并为其撰写展览前言',
        },
        links: [
          { label: { en: 'Preface (in Chinese)', zh: '展览前言' }, url: 'https://cul.sohu.com/a/890124024_678552' },
          { label: { en: 'Opening Address (in Chinese)', zh: '开幕致词' }, url: 'https://mp.weixin.qq.com/s/qBvZ1ZnrO9pX2895g7QaYg' },
        ],
      },
      {
        text: {
          en: 'My artwork "Contemporary china — with a lowercase ‘c’" has been selected as a finalist for John Moores Painting Prize (China)',
          zh: '作品“当代 china — 此处 c 为小写”入围约翰·莫尔绘画奖（中国）',
        },
        links: [
          { label: { en: 'Link', zh: '链接' }, url: 'http://www.johnmooreschina.com/en/painting-prize/previous-winners/2024' },
          { label: { en: 'Report (in Chinese)', zh: '相关报道' }, url: 'https://mp.weixin.qq.com/s/uFPEBI91VuzRlj1tF2XhIg' },
          { label: { en: 'Interview (in Chinese)', zh: '采访内容' }, url: 'https://www.thepaper.cn/newsDetail_forward_30624067' },
        ],
      },
    ],
  },
  {
    year: '2024',
    items: [
      {
        text: {
          en: 'Arts-Residency Exhibition (Hotchpotch Experiment) & Interview at Art Flow, Shanghai',
          zh: '上海艺河湾驻留项目微型个展（乱炖实验）与采访',
        },
        links: [
          { label: { en: 'Photo', zh: '照片' }, url: 'https://live.photoplus.cn/live/pc/2490220/#/live' },
          { label: { en: 'Video (in Chinese)', zh: '视频内容' }, url: 'project/residencyvideo.html' },
        ],
      },
      {
        text: {
          en: 'Arts-Residency at Art Flow, Shanghai (2024.08–2024.11)',
          zh: '上海艺河湾驻留项目 (2024.08–2024.11)',
        },
        links: [{ label: { en: 'Read More (in Chinese)', zh: '详细内容' }, url: 'https://mp.weixin.qq.com/s/S_9AlyvYl8jyFqLNWZqryg' }],
      },
      {
        text: {
          en: 'A Like Artist Vol.3 by Al-Tiba9 Contemporary Art',
          zh: 'A Like Artist，第三期，Al-Tiba9',
        },
        links: [{ label: { en: 'Read More', zh: '详细内容（英文）' }, url: 'https://www.altiba9.com/a-like-artist-volume-03' }],
      },
    ],
  },
  {
    year: '2023',
    items: [
      {
        text: {
          en: 'Laureate at 9° Salon international Art Résilience by Museé de Peinture de Saint-Frajou',
          zh: '第九届“Art Resilience”展览获奖者，Saint-Frajou 美术馆',
        },
        links: [
          { label: { en: 'Read More', zh: '详细内容（英文）' }, url: 'https://www.art-resilience.com/10-salon-international-art-r%C3%A9silience/9-salon-international-art-r%C3%A9silience-2023/' },
          { label: { en: 'Report (in French)', zh: '报道（法文）' }, url: 'https://www.ladepeche.fr/2023/08/24/quarante-artistes-du-monde-pour-le-9e-salon-art-resilience-11412046.php' },
        ],
      },
      {
        text: {
          en: 'Front and Back cover of Modern Renaissance Magazine',
          zh: '《现代文艺复兴杂志》（Modern Renaissance Magazine）封面与封底',
        },
        links: [{ label: { en: 'Read More', zh: '详细内容（英文）' }, url: 'https://www.culturallyarts.com/modernrenaissance' }],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
//  Biography
// ---------------------------------------------------------------------------
export const bio = {
  sections: [
    {
      title: { en: 'Early Life and Education', zh: '早期的经历与教育' },
      body: {
        en: 'Cooper (Zhengyuan Gao) was born and grew up in Guangzhou (China). As a child, apart from being locked into an educational regime that focused on intellectual development, Cooper was interested in playing video games and reading manga. Though he was not an outstanding student, his best subjects were politics (mainly Chinese and Greek philosophy at the time) and mathematics during his middle school years. However, his interest in politics waned once he entered high school, and he faced a difficult decision between pursuing astronomy or mathematics for his higher education. Ultimately, his love for the local beef noodles in Xi\'an (China) and his desire to acquire quantitative tools for analysing social issues led him to study mathematics there. However, his program specialised in information and engineering computation, prompting him to switch his focus to econometrics for his graduate studies. This journey took him to Southampton (United Kingdom), Amsterdam (The Netherlands), New Haven (United States), and back to Amsterdam.',
        zh: '高政鸢（Cooper）出生和成长于广州。小时候，在以智力发展为主的封闭式教育系统下，他学习的之余会选择去打电子游戏和看漫画。虽然在学校成绩平平，但在中学阶段，他的政治（当时主要是中国哲学和古希腊哲学）和数学还算是马马虎虎。然而，进入高中后，他对政治的兴趣逐渐减退，他考虑选择天文学或数学作为自己未来的专业。最后，出于对西北牛肉面的喜爱，以及希望掌握分析社会问题的定量工具，他选择了在西安学习数学。不过，他的专业方向偏向信息计算，这使得他后来在研究生阶段转向了计量经济学。他之后的学习旅程途径南安普顿（英国）、阿姆斯特丹（荷兰）、纽黑文（美国），最后又回到了阿姆斯特丹。',
      },
    },
    {
      title: { en: 'Academic Life', zh: '学术生涯' },
      body: {
        en: 'After completing his Ph.D. study in Amsterdam, Cooper became an associate professor in Chengdu (China), although he primarily spent his time in Iowa City (United States) as a visiting assistant Professor. While in Iowa City, he frequented various cafes, immersing himself in the discussions of multiple writing groups. During this period, his interests gradually shifted towards broader topics in social science beyond economics. Seeking a stable research environment, Cooper relocated to Louvain-la-Neuve (Belgium) where he continued teaching econometrics. While his passion for econometrics dwindled, he reheated some of his scientific passion and got attracted by many Belgian conventions. His academic contract ended at the same time as his first academic paper got published.',
        zh: '在阿姆斯特丹完成博士学位后，Cooper 回到中国（成都）挂职为一名经济学副教授。但是挂职期间，他大部分时间是在爱荷华市（美国）担任访问助理教授。在爱荷华市期间，他常去不同的咖啡馆，（被迫）旁听各种写作小组的讨论。这段时间里，他的兴趣逐渐从经济学扩展到更广泛的社会科学领域。为了寻求一个更稳定的研究环境，Cooper 搬到了新鲁汶（比利时），继续教授计量经济学。随着时间推移，他对计量经济学的热情渐渐消退，与此同时，他重新燃起了对科学的热爱，并对比利时的文化产生了浓厚兴趣。他的第一篇学术论文在他与高校的合同将要完结时发表。',
      },
    },
    {
      title: { en: 'Freelance Life', zh: '自由职业生涯' },
      body: {
        en: 'In 2019, Cooper returned to China, dedicating two years to the creation of a comprehensive reading material symbolising quantitative relations in socio-economics. However, he decided not to finalise the project at the last moment, instead choosing an alternative approach to convey his ideas. Over the next two years, he published two novels set in an imaginative world that offered lighthearted perspectives on abstract social, political, and philosophical issues. In 2022, Cooper relocated to Jingdezhen (China), where he taught himself some pottery techniques, followed by an exploration of painting and engagement in social activities. Currently, he works in his studio, develops his artistic community and explores other potentials.',
        zh: '2019 年，Cooper 回到了中国，花了两年时间编写了一份科普社会经济定量关系的阅读材料。然而，在最后时刻，他决定终止这个任务，转而寻找其他方式表达自己的思想。接下来的两年中，他出版了两部小说，故事背景设定在一个虚构的世界中。在小说里，他用轻松的语言探讨了一些社会、政治和哲学问题。2022 年，Cooper 搬到了景德镇，自学了一些陶艺和绘画技艺，并积极参与社会活动。目前，他在自己的工作室创作作品，开发自己的艺术圈子，并不断探索其他可能性。',
      },
    },
    {
      title: { en: 'Other Activities', zh: '其他活动' },
      body: {
        en: 'In addition to his academic and artistic pursuits, Cooper actively engages in various other hobbies. A passionate hiker, he spends most of his holidays exploring different mountains, immersing himself in the beauty of nature. Cooper often runs in the summer. His personal best marathon time is 4hr00min32sec in Brussel in 2017. Cooper is an amateur player of GO, a game having captivated him since 2006, and achieved his peak level of 2Dan in 2021. Since 2021, chess has become his primary focus in games. His current chess skills are at an approximate level of 1400. Cooper thinks he masters most Chinese home cooking dishes and has now embarked on a journey to learn the art of French and Italian cuisines. On occasion, Cooper plays some sloppy melodies by his digital wind-instrument. Among all the composers, he holds a special fondness for Bach. From time to time, Cooper generates and processes some digital 2D or 3D images and animations. Although he used to take photography more seriously, he now relies on his cellphone to capture moments and memories.',
        zh: '除了学术和职业艺术任务，Cooper 还有其他很多兴趣爱好。他热爱徒步旅行，假期里常常去不同的山脉徒步，享受大自然的美景。夏天的时候，Cooper 也常跑步。他的个人马拉松最好成绩是在 2017 年布鲁塞尔跑出的 4 小时 0 分 32 秒。Cooper 自 2006 年开始迷上了围棋，并在 2021 年达到了业余 2 段的水平。从 2021 年起，他把更多精力放在国际象棋上，目前他的棋力大约在 1400 左右。Cooper 认为自己已经掌握了大部分中国家常菜，现在开始学习法餐和意大利菜的烹饪技巧。他偶尔也会用数字吹管乐器演奏一些小曲子，在作曲家中，他最喜爱的是巴赫。有空的时候，Cooper 还会制作和处理一些数字 2D 或 3D 图像和动画。虽然他曾经对摄影很认真，但现在更多依赖手机来捕捉日常生活中的点滴瞬间。',
      },
    },
  ],
  cv: 'files/Cooper_ArtCV.pdf',
  links: [
    { label: { en: 'Zhihu · Cooper的清谈', zh: '知乎 · Cooper的清谈' }, url: 'https://www.zhihu.com/people/cooper-31-59' },
    { label: { en: 'Knowledge hub (知乎直答)', zh: '知识库（知乎直答）' }, url: 'https://zhida.zhihu.com/repositories/7588441445498717731' },
    { label: { en: 'Instagram', zh: 'Instagram' }, url: 'https://www.instagram.com/dinosaur.a1/' },
    { label: { en: 'ORCID', zh: 'ORCID' }, url: 'https://orcid.org/0009-0004-6445-317X' },
    { label: { en: 'Email', zh: '邮件' }, url: 'mailto:cooper-gao@outlook.com' },
  ],
  positions: [
    {
      period: { en: 'Sept 2019 – now', zh: '2019 年 9 月至今' },
      role: { en: 'Artist and independent scholar', zh: '艺术家、独立学者' },
    },
    {
      period: { en: 'Oct 2014 – Aug 2019', zh: '2014 年 10 月 – 2019 年 8 月' },
      role: { en: 'Chargé de cours of Econometrics, CORE, Université catholique de Louvain', zh: '鲁汶大学 CORE 计量经济学讲师（chargé de cours）' },
    },
    {
      period: { en: 'Jan 2013 – Jun 2014', zh: '2013 年 1 月 – 2014 年 6 月' },
      role: { en: 'Visiting Assistant Professor of Economics, Tippie College of Business, University of Iowa', zh: '爱荷华大学 Tippie 商学院 经济学访问助理教授' },
    },
    {
      period: { en: 'Sept 2012 – Sept 2014', zh: '2012 年 9 月 – 2014 年 9 月' },
      role: { en: 'Associate Professor of Economics, RIEM, Southwestern University of Finance and Economics', zh: '西南财经大学 中国家庭金融调查与研究中心 经济学副教授' },
    },
    {
      period: { en: 'Sept 2010 – Jun 2011', zh: '2010 年 9 月 – 2011 年 6 月' },
      role: { en: 'Rubicon Post-doctoral Scholar, Cowles Foundation, Yale University', zh: '耶鲁大学 Cowles Foundation Rubicon 博士后学者' },
    },
  ],
};

// ---------------------------------------------------------------------------
//  Writing & Research  (formerly the academic homepage)
//  The academic site is retired; its content lives here, next to the art.
// ---------------------------------------------------------------------------
export const research = {
  lead: {
    en: 'Papers, teaching materials and essays — the scholarly side of the thoughts.',
    zh: '论文、教学材料与随笔——学术一侧的想法。',
  },
  interests: {
    en: 'Mysticism and philosophical Daoism, economic theory, and contemporary arts.',
    zh: '神秘主义与哲学性的道家、经济理论、当代艺术。',
  },
  // Where the writing actually lives (both update on Zhihu / WeChat, not here).
  channels: [
    {
      id: 'knowledge-hub',
      kind: { en: 'Knowledge hub · 知乎直答', zh: '知识库 · 知乎直答' },
      live: true,
      title: { en: 'Cooper的清谈 — Knowledge Hub', zh: 'Cooper的清谈 · 知识库' },
      text: {
        en: 'A collection of my writings in Chinese: daily thoughts and insights on the subjects I am following — mathematics, philosophy, art and their mystical undercurrents. It is the place I update most often.',
        zh: '我中文写作的汇集处：关于数学、哲学、艺术及其神秘底色的日常思考与札记，也是我目前更新最频繁的地方。',
      },
      url: 'https://zhida.zhihu.com/repositories/7588441445498717731',
      cta: { en: 'Open the knowledge hub', zh: '进入知识库' },
    },
    {
      id: 'art-mysticism-science',
      kind: { en: 'Essay series · WeChat', zh: '随笔系列 · 微信' },
      title: { en: 'Art · Mysticism · Science', zh: '艺术 · 神秘主义 · 科学' },
      text: {
        en: 'An informal essay series on the foundational interrelations between art, mysticism and science — philosophy, perception, history and systems theory, thinking while walking.',
        zh: '一系列随笔式文章，从哲学、感知、历史与系统理论切入，探索艺术、神秘主义与科学三者之间的根本联系。',
      },
      url: 'https://mp.weixin.qq.com/mp/appmsgalbum?action=getalbum&__biz=Mzg3NTc3MDQ4NA==&scene=2&album_id=4022992235011653632',
      cta: { en: 'Read the series', zh: '阅读系列' },
    },
  ],
  // Published and unpublished papers in one list, newest first.
  // tag: 'arXiv' | 'PhilArchive' | 'Unpublished' | 'in Chinese' (omit for journal articles)
  papersNote: {
    en: 'Published and unpublished work in one place. From 2026 I no longer submit papers to journals; new work is posted here directly.',
    zh: '已发表与未发表的作品放在同一栏。自 2026 年起我不再向期刊投稿，新作直接发布在这里。',
  },
  papers: [
    {
      year: '2026',
      tag: { en: 'PhilArchive', zh: 'PhilArchive' },
      title: { en: 'Daonomy I: Huang-Lao Daoism and the Bi-Polar Machinery of Political Economy', zh: 'Daonomy I：黄老道家与政治经济的双极机器' },
      abstract: {
        en: 'This paper develops a structural comparison between Agamben’s account of the Western “bi-polar machine” of governance and the political-economic mechanism of Huang-Lao Daoism. It argues that both traditions address the problem of sovereign vulnerability by differentiating formless transcendental authority from active, immanent administration. Yet they diverge in their temporal resolution of this division. Whereas Western political theology follows a trajectory oriented toward the accumulation of “Glory,” Huang-Lao political economy operates through cyclical recalibration, with a trajectory regularly returning to the “Void.” By situating it within a comparative framework of political philosophy, political theology, and political economy, this study reframes Huang-Lao Daoism as a coherent political-economic tradition in its own right.',
        zh: '本文在阿甘本关于西方治理「双极机器」的论述与黄老道家的政治经济机制之间展开结构比较。文章指出，两种传统都以区分「无形式的超越性权威」与「能动的内在行政管理」来回应主权脆弱性的问题，但在这一区分的时间性解决上分道扬镳：西方政治神学沿着朝向「荣耀」积累的轨迹前进，而黄老政治经济则通过周期性的重新校准运作，其轨迹不断返回「虚空」。通过将其置于政治哲学、政治神学与政治经济的比较框架中，本研究把黄老道家重新理解为一种自成一体的政治经济传统。',
      },
      links: [
        { label: { en: 'PhilArchive', zh: 'PhilArchive' }, url: 'https://philarchive.org/rec/GAODIH-2' },
        { label: { en: 'Download', zh: '下载' }, url: 'files/DaonomyI.pdf' },
      ],
    },
    {
      year: '2026',
      tag: { en: 'PhilArchive', zh: 'PhilArchive' },
      title: { en: 'Daonomy II: The Triadic Dao and the Epistemic Architecture of Temporal Authority', zh: 'Daonomy II：三元之道与时间性权威的认识论架构' },
      abstract: {
        en: 'Reading Daoist governance as a theory of how transcendent authority is translated into immanent administration, the paper considers a circular temporality—a recurrent oscillation between dynastic formation and dissolution—generated within the Daoist governance. Drawing on Gao’s (2026) triadic differentiation of the Dao into eternal ground, enduring actualizer, and temporal beings, this paper reconstructs a Daoist political-economic model capable of escaping this circular pathology. Within this triadic framework, governance shifts from the biological maintenance of a household order to the dynamic coordination of an evolving epistemic field, administered by agents operating across multiple temporal scales through the complementary operations of contraction, expansion, and revision. The paper further reconceptualizes the Daoist Void not as a static reset to primordial non-being, but as a Fertile Void: a historically accumulated reservoir of latent knowledge that sustains systemic plasticity, thereby creating the conditions for political freedom. The result is a Daoist economy that enables structural transformation without recourse to either eschatological closure or cyclical repetition.',
        zh: '把道家治理读作一种关于超越性权威如何被转译为内在行政的理论，本文考察了道家治理内部生成的循环时间性——王朝形成与解体之间的反复振荡。文章借助 Gao (2026) 对道的三元区分（永恒的根基、持久的实现者、时间性的存在者），重构了一个能够摆脱这种循环病理的道家政治经济模型。在这一三元框架下，治理从维持家国秩序的生物学式养护，转向对一个不断演化的认识论场域的动态协调，由跨多个时间尺度运作的能动者通过收缩、扩张与修正的互补操作来施行。文章进一步把道家的「虚空」重新概念化：它不是回到原初虚无的静态重置，而是一个「丰饶的虚空」——历史积累的潜在知识蓄水池，维持着系统的可塑性，从而为政治自由创造条件。其结果是一种既不诉诸末世论式的终结、也不陷入周期重复的道家经济。',
      },
      links: [
        { label: { en: 'PhilArchive', zh: 'PhilArchive' }, url: 'https://philarchive.org/rec/GAODIT' },
        { label: { en: 'Download', zh: '下载' }, url: 'files/DaonomyII.pdf' },
      ],
    },
    {
      year: '2026',
      tag: { en: 'arXiv', zh: 'arXiv' },
      title: { en: 'Attention is Just Another Name for Coupling? A Fast-Slow ODE Perspective on Hierarchical Pretraining', zh: '注意力只是耦合的另一个名字？——层级预训练的快慢常微分方程视角' },
      abstract: {
        en: 'We re-interpret Transformer pretraining as a fast-slow, singularly perturbed flow along depth, with untied weights as its non-autonomous feature. The linearised dynamics is a depth-ordered product of layer maps. Along a token-homogeneous reference trajectory, the linearised layer factorises along the eigenbasis of a frozen attention kernel. Past a computable saturation depth, the flow factors through the block coarse-graining — in other words, running the layers is running the coarse variable, dually. Weight perturbations supported on the decaying bundle move neither the persistent component of the distinguished trajectory nor the frozen kernel to first order, so the framework partitions parameter space into visible and invisible directions, with the cross-block coupling of the slow path sitting entirely on the visible side. How large a gate the slow path can carry is bounded by a stability margin. On the data side: if block emissions follow an exponential family, block-mean pooling captures all the information the slow path can use; but if neighbouring blocks carry no shared structure, no cross-block channel can help the prediction, and the gate amplitude is invisible in the prediction risk. Stability delimits what the architecture may do; the data decides what it will.',
        zh: '我们把 Transformer 预训练重新诠释为沿深度方向的快慢奇异摄动流，非绑定权重是它的非自治特征。线性化动力学是层映射按深度排序的乘积。沿 token 同质的参考轨迹，线性化的层因子沿冻结注意力核的特征基分解。越过可计算的饱和深度后，流经由块粗粒化而因子化——换言之，运行各层就是对偶地运行粗变量。支撑在衰减丛上的权重扰动，一阶上既不移动特征轨迹的持久分量，也不移动冻结核，因此该框架把参数空间划分为可见方向与不可见方向，而慢路径的跨块耦合完全落在可见一侧。慢路径能承载多大的门控，受稳定性裕度约束。数据一侧：若块发射服从指数族，块均值池化就捕获了慢路径能用的全部信息；但若相邻块之间没有共享结构，任何跨块通道都无助于预测，门控幅度在预测风险中不可见。稳定性划定架构能做什么，数据决定它会做什么。',
      },
      links: [
        { label: { en: 'arXiv', zh: 'arXiv' }, url: 'https://arxiv.org/abs/2606.16730' },
        { label: { en: 'PDF', zh: 'PDF' }, url: 'https://arxiv.org/pdf/2606.16730' },
      ],
    },
    {
      year: '2026',
      title: { en: 'A Systematic Model of Dao’s Temporality', zh: '道的时间性的一个系统模型' },
      abstract: {
        en: 'This paper offers a systematic perspective on Dao’s temporality by examining two distinct structures: a dynamic, enduring aspect and a static, eternal one.',
        zh: '本文从两种结构——动态而持久的面向与静态而永恒的面向——出发，对道的时间性提出一个系统性的视角。',
      },
      links: [
        { label: { en: 'PhilArchive', zh: 'PhilArchive' }, url: 'https://philarchive.org/rec/GAOASM-2' },
        { label: { en: 'Journal', zh: '期刊页面' }, url: 'https://muse.jhu.edu/pub/5/article/979570/pdf' },
      ],
    },
    {
      year: '2024',
      title: { en: 'A New Form of Time Hegemony: Some Thoughts about AI Advancement in the Varieties of Capitalism', zh: '一种新的时间霸权：资本主义多样性与 AI 进展的若干思考' },
      abstract: {
        en: 'The paper was originally written in response to a call for a special issue on AI in 2021. After a long review process (submitted on 9.30.2022, rejected on 4.27.2023, then desk transferred to another journal on 5.5.2023 and rejected on 6.28.2023), it was eventually published in the International Journal of Law, Ethics and Social Sciences (1:1, 2024). While the content may not fall within my area of expertise, I believe it could serve as a stepping stone for further explorations in related fields.',
        zh: '本文最初是为 2021 年一个关于 AI 的特刊征稿而写。经历漫长的审稿（2022.9.30 投稿，2023.4.27 被拒，5.5 转投另一刊物，6.28 再被拒）后，最终发表于《International Journal of Law, Ethics and Social Sciences》(1:1, 2024)。内容虽不在我的专业领域之内，但或许可以成为相关方向进一步探索的垫脚石。',
      },
      links: [
        { label: { en: 'RePEc', zh: 'RePEc' }, url: 'https://ideas.repec.org/a/axf/ijless/v1y2024i1p1-23.html' },
        { label: { en: 'Paper', zh: '论文' }, url: 'https://pdfs.semanticscholar.org/3bf5/1efa68aafa0f4cd9824d53d21deeda479429.pdf' },
        { label: { en: 'Working paper', zh: '工作论文版本' }, url: 'files/Gao_AITime202209.pdf' },
      ],
    },
    {
      year: '2024',
      title: { en: 'Yet Another Model on Contemporary Art Market', zh: '当代艺术市场的又一个模型' },
      abstract: {
        en: 'The inspiration for this paper emerged from my deep engagement with various texts exploring the use of symbols in religion and societal practices. Through this exploration, I began to perceive how contemporary art has, in many aspects, assumed roles traditionally held by religious institutions, including functions such as community unification, existential exploration, and the creation of societal commentaries.',
        zh: '这篇论文的灵感来自我对宗教与社会实践中符号运用的深入阅读。在这一过程中，我开始意识到当代艺术在许多方面接替了传统宗教机构的功能：凝聚共同体、探索存在问题、形成社会评论。',
      },
      links: [{ label: { en: 'Journal', zh: '期刊页面' }, url: 'https://www.ewadirect.com/journals/jaeps/article/view/13513' }],
    },
    {
      year: '2024',
      tag: { en: 'in Chinese', zh: '中文' },
      title: { en: 'Veiled Visions: Exploring Mystical Fusion in Art with a Glimpse into China’s Esoteric Evolution', zh: '浅谈神秘主义与艺术的交融及其在中国发展的脉络初探' },
      abstract: {
        en: 'This article delves into the presence of mysticism within artistic endeavors, with a particular focus on its distinct evolution in China. By delineating the fundamental traits of mysticism and its intersections with art, the paper offers a succinct overview of how mysticism’s three dimensions—negative theology, tacit knowledge, and scientific temperament—find expression within the realm of artistic creation. It scrutinizes how mysticism permeates art, shedding light on its embodiment and impact.',
        zh: '本文探讨神秘主义在艺术创作中的表现及其在中国发展的独特性。通过梳理神秘主义的基本特征和其与艺术的交汇点，文章简要说明了神秘主义的三个维度——否定神学、隐性知识和科学气质——在艺术领域中的表达，并分析神秘主义如何在艺术中找到具象化的体现。',
      },
      links: [{ label: { en: 'Journal', zh: '期刊页面' }, url: 'https://xuezhi.ewapublishing.org/article.html?pk=576f3408f73744df8506311a70bb15a8' }],
    },
    {
      year: '2019',
      title: { en: 'Looking Forward and Looking Backward', zh: '向前看与向后看' },
      abstract: {
        en: 'To date, this stands as my sole econometrics paper that has been published. The initial draft was completed during my visit to the Cowles Foundation in 2011. The earlier version contains additional discussions regarding the fundamental issue of employing numerical expectations in economic models.',
        zh: '这是我迄今唯一发表的计量经济学论文。初稿完成于 2011 年访问 Cowles Foundation 期间。早期版本包含更多关于在经济模型中使用数值期望这一根本问题的讨论。',
      },
      links: [
        { label: { en: 'Journal', zh: '期刊页面' }, url: 'https://www.mdpi.com/2225-1146/7/2/27' },
        { label: { en: 'Earlier version', zh: '早期版本' }, url: 'files/Gao_LFLB_2011_04.pdf' },
      ],
    },
    {
      year: '2017',
      tag: { en: 'arXiv', zh: 'arXiv' },
      title: { en: 'Uncertainty in Economic Growth and Inequality', zh: '经济增长与不平等中的不确定性' },
      abstract: {
        en: 'This paper aims for the consilience of several puzzles regarding growth, beginning by unraveling the uncertainty’s causality inherent in growth and inequality fundamentals. It then establishes aggregation laws that reveal invariance principles among diverse individuals. Finally, it reconstructs metric models to uncover deeper structural connections using U.S. GDP and income data.',
        zh: '本文试图调和若干关于增长的谜题：先揭示增长与不平等基础中内含的不确定性因果，再建立揭示不同个体间不变性原理的加总法则，最后用美国 GDP 与收入数据重构度量模型，挖掘更深层的结构联系。',
      },
      links: [
        { label: { en: 'arXiv', zh: 'arXiv' }, url: 'https://arxiv.org/abs/1705.07234' },
        { label: { en: 'Download', zh: '下载' }, url: 'files/Gao_UncertaintyGrowth.pdf' },
        { label: { en: 'Slides', zh: '报告幻灯片' }, url: 'https://rpubs.com/larcenciel/uncertainty' },
      ],
    },
    {
      year: '',
      tag: { en: 'Unpublished', zh: '未发表' },
      title: { en: 'An Imaginary Realistic Market', zh: '一个虚构的现实市场' },
      abstract: {
        en: 'In this paper, I show how imaginary values intertwine with real prices, generating sequential forces that sway market participants’ beliefs. These heterogeneous beliefs, in turn, direct the market’s movements, creating images that may or may not be foreseen but have tangible consequences in reality.',
        zh: '本文展示虚构价值如何与真实价格交织，产生左右市场参与者信念的序列力量；这些异质信念又引导市场的运动，形成或许无法预见、却在现实中有实际后果的图景。',
      },
      links: [
        { label: { en: 'Paper', zh: '论文' }, url: 'http://hdl.handle.net/2078.1/198744' },
        { label: { en: 'Download', zh: '下载' }, url: 'files/Gao_ImaginaryMarket.pdf' },
        { label: { en: 'Slides', zh: '报告幻灯片' }, url: 'https://rpubs.com/larcenciel/imaginary' },
      ],
    },
    {
      year: '',
      tag: { en: 'Unpublished', zh: '未发表' },
      title: { en: 'My Ph.D Thesis', zh: '我的博士论文' },
      abstract: {
        en: 'My Ph.D. thesis—once lost and lamented—has recently been unearthed. It’s a surreal and rewarding experience to revisit these words and equations after more than ten years. While this work remained unpublished, it is gratifying to see that some of the hypotheses have been independently verified (or emerged?) in various forms over the years. I’m sharing it now as it was then—proceed with curiosity!',
        zh: '我的博士论文曾一度遗失、令人惋惜，最近又被重新发现。十多年后重读这些文字与公式，是一种超现实而有收获的体验。这项工作当时未能发表，但令人欣慰的是，其中一些假设后来以各种形式被独立验证（或重新出现？）。现在按原样分享——请带着好奇心阅读。',
      },
      links: [{ label: { en: 'Download', zh: '下载' }, url: 'files/Gao_thesis.pdf' }],
    },
  ],
  teaching: [
    {
      year: '',
      title: { en: 'Project XXII — An Online Syllabus for Quantitative Socio-Economics', zh: 'Project XXII —— 定量社会经济学在线教学大纲' },
      abstract: {
        en: 'The project aims to construct a comprehensive quantitative system for categorising relations in socio-economics. However, I suspect that the current milieux are not ready for the emergence of such a system. The project has lain dormant since 2022. Following the link, you will find the finished part of the project.',
        zh: '该项目旨在为社会经济中的关系建立一套完整的定量分类体系。但我怀疑当下的环境尚未准备好迎接这样一套体系。项目自 2022 年起搁置。链接中是已完成的部分。',
      },
      links: [{ label: { en: 'Open', zh: '打开' }, url: 'https://zhengyuan-gao.github.io/project-XXII/' }],
    },
    {
      year: '',
      title: { en: 'Time Series', zh: '时间序列' },
      abstract: {
        en: 'The slides (LECON 2031) were developed from the courses I taught to master’s students in economics. Later on, more advanced material was incorporated into a specialised topic course (LECON 2601) focused on econometrics.',
        zh: '这些讲义（LECON 2031）由我为经济学硕士生开设的课程发展而来，后来更深入的内容被纳入计量经济学专题课（LECON 2601）。',
      },
      links: [{ label: { en: 'Slides', zh: '讲义' }, url: 'https://rpubs.com/larcenciel' }],
    },
    {
      year: '',
      title: { en: 'Mathematical Analysis for Students in Economics', zh: '面向经济学学生的数学分析' },
      abstract: {
        en: 'The syllabi were used for giving a mathematical introduction to Ph.D. students in economics. It covered some basic concepts of analysis, real analysis, statistics, probability and partial differential equations.',
        zh: '该大纲用于为经济学博士生提供数学导论，涵盖分析、实分析、统计、概率与偏微分方程的基本概念。',
      },
      links: [
        { label: { en: 'Analysis, statistics and probability', zh: '分析、统计与概率' }, url: 'files/Gao_EconAnalysis_Whole.pdf' },
        { label: { en: 'Partial differential equations', zh: '偏微分方程' }, url: 'files/Gao_Main_PDE_2017.pdf' },
      ],
    },
    {
      year: '',
      title: { en: 'Applied Econometrics', zh: '应用计量经济学' },
      abstract: {
        en: 'The slides (Topic 1–6 and LECON 2601) were for the topic courses specialised in econometrics. The courses covered applied topics in both macro- and micro-econometrics.',
        zh: '讲义（专题 1–6 与 LECON 2601）用于计量经济学专题课，涵盖宏观与微观计量经济学的应用主题。',
      },
      links: [{ label: { en: 'Slides', zh: '讲义' }, url: 'https://rpubs.com/larcenciel' }],
    },
  ],
};
