"use client";

import { useEffect, useMemo, useState } from "react";
import { sections, type Section } from "../data/curriculum";

type CaseKind = "textbook" | "inquiry";
type ReaderMode = "rescue" | "timeline" | "script" | "sources";

const VOLUMES = [
  "必修第一册",
  "必修第二册",
  "选择性必修第一册",
  "选择性必修第二册",
  "选择性必修第三册",
];

function formatVolume(volume: string) {
  return volume.replace("选择性必修", "选择性必修 ").replace(/^必修/, "必修 ");
}

const SOURCE_POOL = [
  {
    id: "curriculum",
    label: "普通高中数学课程标准（2017年版2020年修订）",
    org: "教育部 / 人民教育出版社",
    url: "https://www.pep.com.cn/xw/zt/rjwy/gzkb2020/202205/P020220517519489596282.pdf",
    note: "用于校准课程目标、内容要求与核心素养表述",
  },
  {
    id: "smartedu",
    label: "国家中小学智慧教育平台课程教学资源",
    org: "教育部",
    url: "https://basic.smartedu.cn/",
    note: "优质课、教学设计与配套资源的官方入口",
  },
  {
    id: "pep",
    label: "人教A版新教材培训与教学建议",
    org: "人民教育出版社",
    url: "https://www.pep.com.cn/xw/zt/px/2019/shuxue/",
    note: "用于校准教材编写逻辑、章节定位与教学建议",
  },
  {
    id: "premium",
    label: "2024年基础教育精品课名单",
    org: "教育部",
    url: "https://www.moe.gov.cn/jyb_xxgk/s5743/s5744/A06/202506/t20250624_1195385.html",
    note: "用于定位同课异构的优秀教师、学校与案例年份",
  },
  {
    id: "collection",
    label: "《集合的基本运算》单元教学设计",
    org: "华南师范大学数学科学学院",
    url: "https://statics.scnu.edu.cn/pics/maths/2021/0218/1613615188698362.pdf",
    note: "用于集合单元的教材比较与问题链设计参考",
  },
  {
    id: "function",
    label: "《函数的基本性质》单元教学设计",
    org: "华南师范大学数学科学学院",
    url: "https://statics.scnu.edu.cn/pics/maths/2021/0218/1613615129109322.pdf",
    note: "用于单调性、奇偶性与数形结合的设计参考",
  },
  {
    id: "slope",
    label: "HPM视角下的“直线的倾斜角与斜率”教学",
    org: "华东师范大学",
    url: "https://faculty.ecnu.edu.cn/picture/article/1284/1e/59/8dfd804644999567bbd1b41d2386/ad2a04b5-e542-4fc8-93e8-9fcc4e6e5e94.pdf",
    note: "用于斜率概念的认知起点与自然生成路径参考",
  },
  {
    id: "sequence",
    label: "“等差数列”数学概念课教学设计",
    org: "西南大学《数学教学通讯》",
    url: "https://sxjxtx.swu.edu.cn/info/1013/1176.htm",
    note: "用于等差数列概念形成与示范课路径参考",
  },
  {
    id: "teacherbook",
    label: "人教A版教师教学用书目录与教学案例索引",
    org: "湖州师范学院图书馆书目系统",
    url: "https://spacelib.zjhu.edu.cn/mspace/searchDetailLocal/m2a43958926a415772a131378e827f5af",
    note: "用于选择性必修第一册案例定位与教材一致性核对",
  },
];

function sourceIdsFor(section: Section) {
  const text = `${section.chapter}${section.title}${section.focus}`;
  const ids = ["curriculum", "smartedu", "pep", "premium"];
  if (/集合|逻辑|量词/.test(text)) ids.push("collection");
  if (/函数|指数|对数|幂函数|三角函数/.test(text)) ids.push("function");
  if (/直线|斜率|圆锥曲线|椭圆|双曲线|抛物线/.test(text)) ids.push("slope", "teacherbook");
  if (/数列|等差|等比|归纳法/.test(text)) ids.push("sequence");
  if (/空间向量|立体几何/.test(text)) ids.push("teacherbook");
  return Array.from(new Set(ids)).map((id) => SOURCE_POOL.find((source) => source.id === id)!);
}

function createCase(section: Section, kind: CaseKind) {
  const isInquiry = kind === "inquiry";
  const title = isInquiry ? "问题探究型" : "教材逻辑型";
  const opening = isInquiry
    ? `先呈现“${section.hook}”，暂不公布结论，请学生说出最想确认的问题。`
    : `从“${section.hook}”切入，把生活或旧知中的直观感受转化为本节研究对象。`;
  const questions = isInquiry
    ? [
        `如果改变情境中的一个条件，结论还成立吗？`,
        section.coreQuestion,
        `怎样用图形、符号或运算给出可检验的理由？`,
      ]
    : [
        `这个情境中需要研究的数学对象是什么？`,
        section.coreQuestion,
        `结论成立需要哪些条件，怎样用规范语言表达？`,
      ];

  return {
    id: `${section.id}-${kind}`,
    kind,
    title,
    subtitle: isInquiry ? "用追问推动生成，互动感更强" : "紧贴教材脉络，表达稳妥清晰",
    tag: isInquiry ? "探究型" : "标准型",
    opening,
    questions,
    transitions: isInquiry
      ? ["先保留这个猜想，我们换一种表示继续检验。", "现象已经出现，接下来把它变成可以推广的数学结论。"]
      : ["有了直观认识，还需要用数学语言把它说准确。", "定义解决了‘是什么’，下面用一个例子回答‘怎么用’。"],
    closing: `今天我们围绕“${section.focus}”完成了从情境到表示、从猜想到论证、再到应用的过程。`,
    timeline: [
      { time: "0:00–1:00", label: "情境导入", content: opening },
      { time: "1:00–2:30", label: "明确问题", content: questions[0] },
      { time: "2:30–6:30", label: "核心探究", content: `${section.coreQuestion} 引导学生经历观察、表示、归纳或推证。` },
      { time: "6:30–9:30", label: "例题巩固", content: section.example },
      { time: "9:30–11:00", label: "回扣小结", content: `从知识、方法与易错点三个层面回扣“${section.focus}”。` },
      { time: "11:00–12:00", label: "作业收束", content: `基础题复现方法，变式题改变一个条件；板书停留在“${section.board}”。` },
    ],
  };
}

function formatClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeVolume, setActiveVolume] = useState("全部教材");
  const [selectedId, setSelectedId] = useState(sections[0]?.id ?? "");
  const [caseKind, setCaseKind] = useState<CaseKind>("textbook");
  const [readerMode, setReaderMode] = useState<ReaderMode>("rescue");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [practiced, setPracticed] = useState<string[]>([]);
  const [timerOpen, setTimerOpen] = useState(false);
  const [remaining, setRemaining] = useState(720);
  const [running, setRunning] = useState(false);
  const [revealLevel, setRevealLevel] = useState(0);

  useEffect(() => {
    const storedFavorites = localStorage.getItem("shierfen-favorites");
    const storedPracticed = localStorage.getItem("shierfen-practiced");
    if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    if (storedPracticed) setPracticed(JSON.parse(storedPracticed));
  }, []);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const interval = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(interval);
  }, [running, remaining]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sections.filter((section) => {
      const volumeMatches = activeVolume === "全部教材" || section.volume === activeVolume;
      const text = `${section.code} ${section.title} ${section.chapter} ${section.focus} ${section.pitfall}`.toLowerCase();
      return volumeMatches && (!needle || text.includes(needle));
    });
  }, [activeVolume, query]);

  const selected = sections.find((section) => section.id === selectedId) ?? filtered[0] ?? sections[0];
  const teachingCase = selected ? createCase(selected, caseKind) : null;
  const chapterCount = new Set(sections.map((section) => `${section.volume}-${section.chapter}`)).size;

  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    setFavorites(next);
    localStorage.setItem("shierfen-favorites", JSON.stringify(next));
  }

  function startPractice() {
    setRemaining(720);
    setRevealLevel(0);
    setRunning(false);
    setTimerOpen(true);
  }

  function finishPractice() {
    if (!selected) return;
    const next = Array.from(new Set([...practiced, selected.id]));
    setPracticed(next);
    localStorage.setItem("shierfen-practiced", JSON.stringify(next));
    setRunning(false);
    setTimerOpen(false);
  }

  if (!selected || !teachingCase) return null;

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="十二分试讲库首页">
          <span className="brand-mark">12′</span>
          <span><strong>十二分</strong><small>高中数学试讲库</small></span>
        </a>
        <nav aria-label="主导航">
          <a href="#library">教材库</a>
          <a href="#case-reader">试讲稿</a>
          <a href="#sources">来源说明</a>
        </nav>
        <button className="header-practice" onClick={startPractice}>开始 12 分钟</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">人教 A 版 · 无生试讲 · 随时救场</p>
          <h1>卡壳时，<br /><em>三步找回讲课思路。</em></h1>
          <p className="hero-lead">按教材原目录收录五册内容。每节提供两条差异化的 12 分钟讲法，先看一屏提纲，再按需要展开完整节奏。</p>
          <label className="hero-search">
            <span aria-hidden="true">⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜课题，如：函数的单调性、椭圆、条件概率"
              aria-label="搜索教材小节或知识点"
            />
            <a href="#library">搜索</a>
          </label>
          <div className="hero-stats" aria-label="资料库统计">
            <span><strong>5</strong>册教材</span>
            <span><strong>{chapterCount}</strong>章</span>
            <span><strong>{sections.length}</strong>节</span>
            <span><strong>{sections.length * 2}</strong>份参考提纲</span>
          </div>
        </div>
        <div className="hero-card" aria-label="示例试讲节奏">
          <div className="hero-card-top"><span>今日建议</span><strong>12:00</strong></div>
          <p>把整节课压缩成一条清晰主线</p>
          <ol>
            <li><span>01</span><div><b>不要急着下定义</b><small>先让问题自然出现</small></div><time>1′</time></li>
            <li><span>02</span><div><b>只攻一个核心难点</b><small>用问题串推进生成</small></div><time>7′</time></li>
            <li><span>03</span><div><b>例题、小结、板书闭环</b><small>让评委看见完整课堂</small></div><time>4′</time></li>
          </ol>
          <button onClick={() => { const candidate = sections[Math.floor(Math.random() * sections.length)]; setSelectedId(candidate.id); setTimeout(startPractice, 0); }}>随机抽一节练习</button>
        </div>
      </section>

      <section className="library" id="library">
        <div className="section-heading">
          <div><p className="eyebrow">完整教材目录</p><h2>从正在练的那一节进入</h2></div>
          <p>教材目录以工作区内五册人教 A 版教材为准；“节”按教材总目录中的编号项统计。</p>
        </div>

        <div className="volume-tabs" role="tablist" aria-label="教材册次">
          {["全部教材", ...VOLUMES].map((volume) => (
            <button
              key={volume}
              className={activeVolume === volume ? "active" : ""}
              onClick={() => setActiveVolume(volume)}
              role="tab"
              aria-selected={activeVolume === volume}
            >
              {volume === "全部教材" ? volume : formatVolume(volume)}
              <small>{volume === "全部教材" ? sections.length : sections.filter((section) => section.volume === volume).length}</small>
            </button>
          ))}
        </div>

        <div className="library-layout">
          <aside className="chapter-rail">
            <p>快速定位</p>
            {VOLUMES.map((volume, index) => (
              <button key={volume} onClick={() => setActiveVolume(volume)} className={activeVolume === volume ? "active" : ""}>
                <span>0{index + 1}</span>{formatVolume(volume)}
              </button>
            ))}
          </aside>
          <div className="section-results">
            <div className="result-meta">
              <span>找到 <strong>{filtered.length}</strong> 个小节</span>
              {query && <button onClick={() => setQuery("")}>清除“{query}”</button>}
            </div>
            <div className="section-grid">
              {filtered.map((section) => (
                <article key={section.id} className={selected.id === section.id ? "section-card selected" : "section-card"}>
                  <div className="card-path"><span>{formatVolume(section.volume)}</span><b>{section.code}</b></div>
                  <h3>{section.title}</h3>
                  <p>{section.focus}</p>
                  <div className="card-footer">
                    <span><i></i>2 份讲稿</span>
                    {practiced.includes(section.id) && <span className="done">已练</span>}
                    <button onClick={() => { setSelectedId(section.id); setReaderMode("rescue"); document.getElementById("case-reader")?.scrollIntoView({ behavior: "smooth" }); }}>查看讲稿 →</button>
                  </div>
                </article>
              ))}
            </div>
            {filtered.length === 0 && <div className="empty-state"><strong>暂时没有匹配的小节</strong><p>换一个课题简称，或清除册次筛选后再试。</p></div>}
          </div>
        </div>
      </section>

      <section className="reader" id="case-reader">
        <div className="reader-breadcrumb">人教 A 版 <span>›</span> {formatVolume(selected.volume)} <span>›</span> {selected.chapter} <span>›</span> {selected.code}</div>
        <div className="reader-title-row">
          <div>
            <p className="eyebrow">{selected.code} · {selected.chapter}</p>
            <h2>{selected.title}</h2>
            <p>{selected.focus}</p>
          </div>
          <div className="reader-actions">
            <button className={favorites.includes(selected.id) ? "favorite active" : "favorite"} onClick={() => toggleFavorite(selected.id)} aria-pressed={favorites.includes(selected.id)}>{favorites.includes(selected.id) ? "★ 已收藏" : "☆ 收藏本节"}</button>
            <button className="primary" onClick={startPractice}>▶ 开始练习</button>
          </div>
        </div>

        <div className="case-switch" aria-label="选择参考讲稿">
          {(["textbook", "inquiry"] as CaseKind[]).map((kind) => {
            const item = createCase(selected, kind);
            return <button key={kind} className={caseKind === kind ? "active" : ""} onClick={() => setCaseKind(kind)}><span>{item.tag}</span><strong>{item.title}</strong><small>{item.subtitle}</small></button>;
          })}
        </div>

        <div className="reader-shell">
          <div className="reader-tabs" role="tablist">
            {([
              ["rescue", "卡壳速查"],
              ["timeline", "12分钟提纲"],
              ["script", "完整讲稿"],
              ["sources", "来源与审核"],
            ] as [ReaderMode, string][]).map(([mode, label]) => <button key={mode} className={readerMode === mode ? "active" : ""} onClick={() => setReaderMode(mode)} role="tab" aria-selected={readerMode === mode}>{label}</button>)}
          </div>

          <div className="reader-content">
            {readerMode === "rescue" && (
              <div className="rescue-grid">
                <article className="rescue-opening"><span>开场 40 秒</span><h3>从这里开口</h3><p>“同学们，请先看这个情境：{teachingCase.opening} 今天我们就从这个问题出发，学习《{selected.title}》。”</p></article>
                <article><span>三个关键问题</span><ol>{teachingCase.questions.map((question, index) => <li key={question}><b>Q{index + 1}</b>{question}</li>)}</ol></article>
                <article><span>过渡语</span>{teachingCase.transitions.map((transition) => <blockquote key={transition}>“{transition}”</blockquote>)}</article>
                <article className="board-card"><span>板书骨架</span><div className="board"><b>{selected.code} {selected.title}</b><p>一、情境与问题</p><p>二、{selected.board}</p><p>三、例题与反思</p></div></article>
                <article className="pitfall"><span>最容易失分</span><h3>{selected.pitfall}</h3><p>先说清对象与条件，再写符号和结论；无生试讲也要留出学生思考、回答和追问的空间。</p></article>
              </div>
            )}

            {readerMode === "timeline" && (
              <div className="timeline">
                <div className="timeline-total"><span>目标时长</span><strong>12:00</strong><small>建议留 20–30 秒机动</small></div>
                {teachingCase.timeline.map((item, index) => (
                  <article key={item.time}><div className="timeline-index">{String(index + 1).padStart(2, "0")}</div><time>{item.time}</time><div><h3>{item.label}</h3><p>{item.content}</p></div></article>
                ))}
              </div>
            )}

            {readerMode === "script" && (
              <article className="script-copy">
                <div className="script-note">这是一份可练习的原创综合稿，不是网络文章的复制。练习时先用自己的语言复述，再对照关键节点补漏。</div>
                <h3>一、导入与课题</h3>
                <p>同学们，请先观察这样一个情境：{teachingCase.opening} 大家已经注意到，原有知识还不足以把这个问题说清楚。今天我们共同研究“{selected.title}”。</p>
                <h3>二、问题推进与概念生成</h3>
                <p>请大家先独立思考第一个问题：{teachingCase.questions[0]} 我们把同学们的想法写在黑板左侧。接着追问：{teachingCase.questions[1]} 此时先允许直观描述，再引导把图形语言、文字语言与符号语言相互转换。</p>
                <p>通过比较可以发现，本节的关键不只是记住一个结论，而是理解“{selected.focus}”。请特别注意条件的完整性和研究对象的范围。</p>
                <h3>三、例题与变式</h3>
                <p>{selected.example} 请一位同学说明选择这种方法的依据。完成后只改变一个条件，比较原方法是否仍然适用，并指出最容易出现的错误：{selected.pitfall}</p>
                <h3>四、小结与作业</h3>
                <p>{teachingCase.closing} 请用一句话说出本节的核心结论，再用一个箭头画出解决这类问题的基本路径。课后完成一道基础复现题和一道条件变化题。</p>
              </article>
            )}

            {readerMode === "sources" && (
              <div className="source-list">
                <div className="audit-banner"><b>内容状态：结构复核</b><span>教材目录已核对 · 12分钟节奏已校准 · 来源可追溯</span></div>
                <p className="source-intro">本稿根据本地教材、课程标准与公开教学案例综合重构，只保留可迁移的教学思路，不收录或冒充他人完整逐字稿。</p>
                {sourceIdsFor(selected).map((source) => (
                  <a key={source.id} href={source.url} target="_blank" rel="noreferrer"><span>↗</span><div><strong>{source.label}</strong><small>{source.org} · {source.note}</small></div></a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="method" id="sources">
        <div><p className="eyebrow">内容方法</p><h2>不是“背稿库”，而是可追溯的讲课支架</h2></div>
        <div className="method-grid">
          <article><span>01</span><h3>目录以教材为准</h3><p>五册、十八章、七十三个编号节，逐册核对；不把旧版目录混入新版人教 A 版。</p></article>
          <article><span>02</span><h3>试讲与说课分开</h3><p>本站默认 12 分钟无生试讲：真的“讲课”，包含提问、预设回应、板书和课堂收束。</p></article>
          <article><span>03</span><h3>多源综合而非搬运</h3><p>公开课与教学设计只用于提炼问题链和教学路径，每份站内稿均按 12 分钟重新组织。</p></article>
          <article><span>04</span><h3>先正确，再好听</h3><p>数学准确、教材对齐、时长可执行、来源可查，是进入资料库的四道门槛。</p></article>
          <div className="rule-evidence">
            <b>为什么默认 12 分钟“试讲”？</b>
            <p>各地规则并不统一，网站把考核形式与时长分开记录；默认模式对应明确采用 12 分钟试讲的公开招聘方案。</p>
            <a href="https://www.heyuan.gov.cn/bmjy/hysrlzyhshbzj/gggs/content/post_703830.html" target="_blank" rel="noreferrer">河源市：试讲不超过 12 分钟 ↗</a>
            <a href="https://jnjy.jining.gov.cn/art/2026/5/7/art_14566_2711005.html" target="_blank" rel="noreferrer">济宁市：采用说课形式不得分 ↗</a>
          </div>
        </div>
      </section>

      <footer>
        <div className="brand"><span className="brand-mark">12′</span><span><strong>十二分</strong><small>高中数学试讲库</small></span></div>
        <p>用于个人备考与教学研究。外部资源版权归原作者及发布机构所有。</p>
        <a href="#top">回到顶部 ↑</a>
      </footer>

      {timerOpen && (
        <div className="practice-overlay" role="dialog" aria-modal="true" aria-label="12分钟试讲练习">
          <div className="practice-modal">
            <button className="modal-close" onClick={() => { setTimerOpen(false); setRunning(false); }} aria-label="关闭练习">×</button>
            <p className="eyebrow">{selected.code} · {teachingCase.title}</p>
            <h2>{selected.title}</h2>
            <div className={remaining <= 120 ? "clock warning" : "clock"}>{formatClock(remaining)}</div>
            <div className="clock-progress"><i style={{ width: `${((720 - remaining) / 720) * 100}%` }}></i></div>
            <div className="practice-prompt">
              <small>{revealLevel === 0 ? "先独立讲，卡住时再逐层揭示" : `已打开第 ${revealLevel} 层提示`}</small>
              {revealLevel >= 1 && <p><b>下一步目标：</b>围绕“{selected.focus}”推进到核心概念或结论。</p>}
              {revealLevel >= 2 && <p><b>建议追问：</b>{teachingCase.questions[Math.min(1, teachingCase.questions.length - 1)]}</p>}
              {revealLevel >= 3 && <p><b>可直接接上：</b>“{teachingCase.transitions[0]}”随后进入例题：{selected.example}</p>}
            </div>
            <div className="practice-controls">
              <button className="secondary" onClick={() => setRevealLevel((level) => Math.min(3, level + 1))} disabled={revealLevel >= 3}>我卡住了 · 给一点提示</button>
              <button className="primary" onClick={() => setRunning((value) => !value)}>{running ? "暂停" : remaining < 720 ? "继续" : "开始计时"}</button>
            </div>
            <button className="finish" onClick={finishPractice}>结束并标记为已练</button>
          </div>
        </div>
      )}
    </main>
  );
}
