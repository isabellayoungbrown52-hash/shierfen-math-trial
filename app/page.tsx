"use client";

import { useEffect, useMemo, useState } from "react";
import { sections, type Section } from "../data/curriculum";
import {
  METHOD_PRINCIPLES,
  RESEARCH_REFERENCES,
  bookReferenceFor,
  problemOriginFor,
  researchCaseFor,
  researchReferenceForId,
} from "../data/problem-driven";

type CaseKind = "textbook" | "inquiry";
type ReaderMode = "rescue" | "flow" | "timeline" | "script" | "sources";

const TEXTBOOKS = [
  { id: "b1", title: "必修第一册", pages: 271, contentId: "6e764703-6e5e-4ea3-9462-34652c2678ef" },
  { id: "b2", title: "必修第二册", pages: 283, contentId: "d296fc79-8d47-4b18-862c-6df49adc2ce0" },
  { id: "x1", title: "选择性必修第一册", pages: 155, contentId: "d0fd2c1f-6b4f-43f0-8229-de0a53b197df" },
  { id: "x2", title: "选择性必修第二册", pages: 115, contentId: "99c1fb5b-d1e0-4238-90b9-a573ab84bf08" },
  { id: "x3", title: "选择性必修第三册", pages: 155, contentId: "ffaba6c3-497d-47b0-b91a-784f43625507" },
];

function textbookUrl(contentId: string) {
  return `https://basic.smartedu.cn/tchMaterial/detail?contentType=assets_document&contentId=${contentId}&catalogType=tchMaterial&subCatalog=tchMaterial`;
}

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

function lessonDesignFor(section: Section) {
  const topic = `${section.chapter}${section.title}${section.focus}`;
  if (/集合|量词|条件|逻辑/.test(topic)) return {
    activity: "让学生把自然语言逐句翻译成集合或逻辑语言，并用元素检验、集合包含或反例核对表述",
    evidence: "对象是否明确、范围是否给定、推出方向是否正确，是判断表述严谨性的三条证据",
    variation: "改变研究范围或调换命题方向，比较原结论是否仍然成立",
    boardMove: "把自然语言写在左侧，符号表达写在右侧，用箭头对应关键词与数学关系",
  };
  if (/不等式|最值|方程/.test(topic)) return {
    activity: "先判断各量的范围与符号，再比较代数变形、函数图象和构造方法各自的适用条件",
    evidence: "每一步等价变形都要保留定义域、符号与取等条件，不能只写最后结果",
    variation: "改变参数符号、端点是否取到或取等条件，检查解集和最值是否随之改变",
    boardMove: "在主式旁单列条件栏，把变形依据、符号变化和取等条件一一对齐",
  };
  if (/三角|正弦|余弦|弧度|单位圆/.test(topic)) return {
    activity: "借助单位圆、关键角和图象变化，让学生从坐标关系中解释公式与性质，而不是只背口诀",
    evidence: "角的位置、坐标符号、周期与定义域共同决定结论，图象直观必须与代数表达相互印证",
    variation: "改变角所在象限、周期范围或参数符号，判断函数值与图象特征怎样变化",
    boardMove: "保留单位圆或关键点草图，在旁边同步记录坐标变化和对应公式",
  };
  if (/空间|立体|空间向量/.test(topic)) return {
    activity: "先在模型中识别点、线、面关系，再把空间直观转化为可证明的几何条件或向量关系",
    evidence: "图形只能帮助发现关系，最终结论必须由判定定理、性质定理或向量运算给出",
    variation: "移动一个点或改变一组平行、垂直条件，判断原有空间关系是否保持",
    boardMove: "规范画出空间图形，用不同线型表示可见线与遮挡线，并在右侧写出证明链",
  };
  if (/直线|圆|椭圆|双曲线|抛物线|平面向量/.test(topic)) return {
    activity: "让学生在图形观察、坐标表示和代数运算之间往返，寻找决定位置与数量关系的关键条件",
    evidence: "几何结论要能回到方程、向量或距离关系中验证，运算结果也要回到图形解释",
    variation: "改变斜率、位置关系或参数取值，比较图形形状、交点个数与结论的变化",
    boardMove: "左侧画示意图并标注已知量，右侧按条件—关系—结论写出代数化过程",
  };
  if (/概率|随机|统计|抽样|分布|回归|相关|成对数据/.test(topic)) return {
    activity: "从真实随机情境或数据表出发，先明确样本空间、随机变量和统计量，再选择合适模型",
    evidence: "结论必须说明数据来源、事件条件或模型假设，数值结果要回到原情境解释",
    variation: "改变条件事件、抽样方式或数据中的一个观测值，比较概率和统计结论是否稳定",
    boardMove: "依次写出情境对象、事件或变量、计算模型和实际解释，避免只留下公式",
  };
  if (/数列|数学归纳法/.test(topic)) return {
    activity: "通过前几项观察变化规律，再把局部发现转化为递推关系、通项表达或严格证明",
    evidence: "有限项只能支持猜想，通项推导、递推验证或归纳证明才能说明一般性",
    variation: "改变首项、公差、公比或递推条件，分析原规律和求解路径怎样调整",
    boardMove: "按特殊项—规律猜想—一般表达—验证说明的顺序组织板书",
  };
  if (/函数|指数|对数|幂函数|导数/.test(topic)) return {
    activity: "从对应关系、数据或图象出发，先检查定义域，再用解析式与图象共同研究变化规律",
    evidence: "函数性质必须指明定义域或区间，图象判断要能用代数关系或导数符号说明",
    variation: "改变参数、定义域或研究区间，判断图象位置、单调性和最值结论是否改变",
    boardMove: "把定义域写在板书首位，随后并列呈现解析推理、图象特征与性质结论",
  };
  if (/计数|排列|组合|二项式/.test(topic)) return {
    activity: "让学生先辨认任务是分类还是分步，再通过小规模枚举检查是否重复、遗漏",
    evidence: "计数方案必须说明对象、顺序与限制条件，结果要能由另一种方法或枚举进行校验",
    variation: "增加一个限制条件或改变是否计序，比较计数模型与结果如何变化",
    boardMove: "用流程图标出分类与分步，在每条分支旁写清限制条件和计数依据",
  };
  return {
    activity: "让学生先用具体例子形成直观判断，再用定义、性质或运算把判断提升为一般结论",
    evidence: "结论要同时交代研究对象、成立条件、推理依据与规范表达",
    variation: "改变一个关键条件，比较原方法的适用范围和需要调整的步骤",
    boardMove: "按问题—依据—结论—应用的顺序留下板书主线",
  };
}

function createCase(section: Section, kind: CaseKind) {
  const isInquiry = kind === "inquiry";
  const title = isInquiry ? "问题探究型" : "教材逻辑型";
  const topic = `${section.chapter}${section.title}${section.focus}`;
  const design = lessonDesignFor(section);
  const bookReference = bookReferenceFor(section);
  const researchCase = researchCaseFor(section);
  const problemOrigin = problemOriginFor(section);
  const isResearchAdaptation = !isInquiry && Boolean(researchCase);
  const literacy = /概率|统计|随机|回归|抽样|数据/.test(topic)
    ? "数据分析、数学建模与理性判断"
    : /空间|立体|向量|直线|圆|椭圆|双曲线|抛物线/.test(topic)
      ? "直观想象、逻辑推理与数学运算"
      : /函数|导数|数列|不等式|方程/.test(topic)
        ? "数学抽象、逻辑推理与数学运算"
        : "数学抽象、逻辑推理与规范表达";
  const representation = /空间|立体|向量|直线|圆|椭圆|双曲线|抛物线|图象/.test(topic)
    ? "图形语言、文字语言与符号语言"
    : /概率|统计|随机|回归|抽样|数据/.test(topic)
      ? "情境语言、数据表示与符号语言"
      : "文字语言、符号语言与必要的图象表示";
  const pathway = isInquiry
    ? {
        driverQuestion: section.coreQuestion,
        entryContext: `不先给出课题与结论，直接呈现开放材料：${section.hook}`,
        learningAction: `学生先独立提出猜想，再以小组为单位选择${representation}中的至少两种表示进行检验；教师只记录分歧，不提前裁决`,
        exampleTask: `把原例题改造成开放探究：${section.example} 学生先提出两种可能路径，比较各自依据后再选择方法`,
        boundaryTask: `由学生主动改变一个关键条件，构造能支持或推翻原猜想的新例子，并说明方法边界`,
        boardLine: "学生问题 → 初始猜想 → 多种证据 → 修正结论 → 新问题",
      }
    : {
        driverQuestion: `“${section.focus}”怎样从已有知识自然产生，并形成规范、可复用的数学方法？`,
        entryContext: `先回顾与本节直接相关的旧知识，再对照教材典型情境：${section.hook}`,
        learningAction: `${design.activity}；教师按“研究对象—成立条件—规范表示—方法应用”四步搭设支架`,
        exampleTask: `按教材典型例题进行规范示范：${section.example} 重点呈现审题、选法、书写和检验的完整格式`,
        boundaryTask: `${design.variation}，由教师给出变式，学生判断原方法能否直接迁移`,
        boardLine: `旧知依据 → 新知定义 → 性质方法 → 典型例题 → 条件边界`,
      };
  const opening = isInquiry
    ? `请看老师呈现的材料：${pathway.entryContext}。先不说今天学什么，请大家独立观察十秒钟，写下一个你真正想解决的问题。`
    : `请回忆上节课最相关的知识，再看教材中的典型情境：${pathway.entryContext}。旧知识在哪一步不够用了？`;
  const questions = isInquiry
    ? [
        pathway.driverQuestion,
        `从刚才的观察中，哪些量、图形或关系保持不变，哪些正在变化？这能支持怎样的猜想？`,
        `这个猜想只对眼前的例子成立，还是对本节研究对象普遍成立？怎样借助${representation}小心求证？`,
        pathway.boundaryTask,
      ]
    : [
        `已有知识能够解决到哪一步，新出现的数学对象是什么？`,
        pathway.driverQuestion,
        `结论成立需要哪些条件，怎样用规范语言表达？`,
        `教材例题中的哪一个条件决定了方法选择，标准书写应保留哪些步骤？`,
      ];

  const transitions = isInquiry
    ? [
        "先保留这个猜想。一个例子可以帮助我们发现规律，却还不能代替一般性的说明。",
        `大家已经从不同角度看到了同一个结构，下面把它统一到${representation}中。`,
        "结论已经得到，但会用还不够，我们再通过变式检验它的适用边界。",
      ]
    : [
        "有了直观认识，还需要用数学语言把研究对象和条件说准确。",
        "定义回答了‘是什么’，接下来从条件出发研究它‘有什么性质’。",
        "方法已经形成，下面通过一道典型例题把判断依据、书写步骤和检验过程连起来。",
      ];
  const objectives = [
    `知识与技能：理解“${section.focus}”，能够辨认适用条件，并用规范的数学语言完成表示、推理或运算。`,
    isInquiry
      ? `过程与方法：经历“自主提问—形成猜想—多路求证—修正结论—创编变式”的学生探究过程，学会在${representation}之间转换。`
      : `过程与方法：沿“旧知唤醒—概念生成—规范表达—例题示范—条件迁移”的教材逻辑形成稳定方法。`,
    `核心素养：发展${literacy}，形成先审条件、再选方法、最后检验结论的学习习惯。`,
  ];
  const keyPoint = `把“${section.focus}”讲清楚，并能在典型问题中准确识别和运用。`;
  const difficulty = `围绕“${pathway.driverQuestion}”完成由直观认识到严谨表达的跨越，避免只记结论、不讲依据。`;

  const scriptBlocks = [
    {
      title: "一、问候与情境导入",
      paragraphs: [
        `上课！同学们好，请坐。今天的数学课，我们先从一个熟悉而又值得推敲的问题开始。${opening}`,
        `我看到前排这位同学已经有了想法，请你来说。好，你注意到了情境中的数量或位置关系；另一位同学补充得也很好，他发现旧知识只能解决其中一部分。正是这个“还说不清楚的地方”，构成了今天的学习任务。请大家把目光聚焦到课题——《${section.title}》。教师板书课题。`,
      ],
    },
    {
      title: isInquiry ? "二、自主尝试与交流猜想" : "二、回顾旧知与提出问题",
      paragraphs: [
        isInquiry
          ? `【自主探究】请大家先独立思考，再与同桌交流：${questions[0]} ${pathway.learningAction}。交流时不仅要说“我认为是什么”，还要说“我的依据是什么”。`
          : `【旧知唤醒】先回忆与本节最相关的知识。现在回到情境：${questions[0]} 【板书】圈出新旧知识的连接点。接下来按教材研究顺序推进：${pathway.learningAction}。`,
        isInquiry
          ? `第一位同学借助特殊例子得到了一个猜想，思路很敏锐；第二位同学尝试用符号说明，方向更接近一般结论。${transitions[0]} 请大家继续追问：${questions[1]}`
          : `由大家的回答可以看出，新知识并不是凭空出现的，而是原有知识在新问题中的自然延伸。${transitions[0]} 因此，本节要集中解决的核心问题是：${pathway.driverQuestion}`,
      ],
    },
    {
      title: "三、建构新知与突破难点",
      paragraphs: [
        `请大家观察、比较刚才的几种表示。我们要研究的核心是“${section.focus}”。先说研究对象，再说成立条件，最后给出结论。【追问】判断是否成立，不能只凭感觉，我们应当寻找什么证据？${design.evidence}。${transitions[1]}`,
        `这里给大家半分钟整理。谁愿意完整表述？这位同学已经说出了主要关系，但还缺少条件；请旁边同学补充。现在表述完整了。数学结论的严谨性往往就体现在这些容易被忽略的条件中。请全班一起检查：对象是否明确、符号是否统一、推理方向是否正确。`,
        `为了真正理解，而不是机械记忆，我们再回答一个“为什么”：${questions[2]} 请大家从${representation}中的两个角度相互印证。【板书】${design.boardMove}。经过比较，我们得到的不仅是结论，也得到了一条可以迁移的方法路径：先观察结构，再选择表示，随后完成推理，最后回到条件检验。`,
      ],
    },
    {
      title: "四、典型例题与规范示范",
      paragraphs: [
        `${isInquiry ? "下面进入开放任务，不规定唯一方法。" : "下面看教材中的典型例题。"}${pathway.exampleTask} 请先不要急着计算，圈出决定方法的条件，并说出你准备验证什么。`,
        isInquiry
          ? `【学生展示】先并列保留两种方案，分别追问“依据是什么、条件够不够、能否解释结果”。教师不代替学生板演，只把不同方案整理到“${pathway.boardLine}”的主线上。`
          : `【教师板演】我们按“审题—选法—推理或运算—检验”四步完成。${design.boardMove}。每写一步都说明依据，不省略关键条件。`,
        `结果得到后不立即结束。我们把结论代回原条件，检查范围、符号、端点或实际意义是否满足。请一位同学复述完整思路，另一位同学评价其中哪一步最能体现本节核心方法。这样的互评能帮助我们把“会做一道题”提升为“掌握一类题”。`,
      ],
    },
    {
      title: "五、变式练习与课堂评价",
      paragraphs: [
        `【${isInquiry ? "学生创编" : "教师变式"}】${pathway.boundaryTask}。请大家先判断原方法能否直接使用；若不能，应该调整哪一步。`,
        `我看到多数同学能够沿用主方法，也有同学在条件变化处出现了分歧。请这位同学展示。你的思路主线是对的，问题出在条件检查不够完整；能够发现并修正，说明你已经在真正理解。另一种解法也很有价值，它从不同表示出发，最后回到了同一个核心关系。`,
        `${transitions[2]} 通过原题与变式的对照可以发现：方法不是固定步骤的堆叠，适用条件才是连接知识与问题的桥梁。`,
      ],
    },
    {
      title: "六、易错辨析与板书回扣",
      paragraphs: [
        `请判断下面这种说法是否严谨：${section.pitfall} 不急着回答“对”或“错”，请指出错误发生在对象、条件、推理还是表达。教师根据学生回答，用不同颜色在板书上标出易错位置。`,
        `【纠错】我们采用三步：先找到缺失或误用的条件，再说明为什么会导致错误，最后给出规范改写。请大家把修正后的表达与原表达逐项对照，并在最关键的条件下面画线。`,
      ],
    },
    {
      title: "七、课堂小结与分层作业",
      paragraphs: [
        `同学们，请暂时合上课本，沿着板书回顾今天的学习。谁能从“学了什么、怎样得到、如何应用、哪里易错”四个方面作总结？这位同学概括得很有条理。今天我们围绕“${section.focus}”，经历了从情境到数学问题、从直观到严谨表达、再到例题和变式应用的完整过程。`,
        `课后作业分两层：基础任务是整理今天的定义、性质或方法，并独立完成一道同结构题；提升任务是改变例题中的一个条件，判断原结论是否保持，并写出理由。希望大家带着问题继续思考。今天的课就到这里，同学们再见。`,
      ],
    },
  ];

  return {
    id: `${section.id}-${kind}`,
    kind,
    title: isResearchAdaptation ? "论文课例改编型" : title,
    subtitle: isInquiry
      ? "基于专著方法原创，突出学生生成"
      : isResearchAdaptation
        ? "只改编已核对全文中的对应课例"
        : "基于专著方法原创，紧贴教材逻辑",
    tag: isInquiry ? "原创型" : isResearchAdaptation ? "论文型" : "专著型",
    opening,
    questions,
    transitions,
    objectives,
    keyPoint,
    difficulty,
    literacy,
    bookReference: isInquiry ? null : bookReference,
    researchCase: isResearchAdaptation ? researchCase : null,
    problemOrigin,
    design,
    pathway,
    scriptBlocks,
    closing: `今天我们围绕“${section.focus}”完成了从情境到表示、从猜想到论证、再到应用的过程。`,
    timeline: [
      { time: "0:00–1:00", label: "情境导入", content: opening },
      { time: "1:00–2:30", label: "明确问题", content: questions[0] },
      { time: "2:30–6:30", label: isInquiry ? "学生生成与求证" : "教材建构与规范", content: `${pathway.driverQuestion} ${pathway.learningAction}。` },
      { time: "6:30–9:30", label: isInquiry ? "开放任务比较" : "典型例题示范", content: pathway.exampleTask },
      { time: "9:30–11:00", label: "回扣小结", content: `从知识、方法与易错点三个层面回扣“${section.focus}”。` },
      { time: "11:00–12:00", label: "作业收束", content: `板书停留在“${pathway.boardLine}”。` },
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
  const [readerMode, setReaderMode] = useState<ReaderMode>("script");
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
  const researchCaseCount = sections.filter((section) => researchCaseFor(section)).length;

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
          <span className="brand-mark">讲</span>
          <span><strong>十二分</strong><small>高中数学试讲库</small></span>
        </a>
        <nav aria-label="主导航">
          <a href="#library">试讲目录</a>
          <a href="#case-reader">试讲稿</a>
          <a href="#method">方法</a>
          <a href="#textbooks">教材辅助</a>
        </nav>
        <button className="header-practice" onClick={startPractice}>开始练习</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">人教 A 版 · 高中数学 · 教师编面试</p>
          <h1>高中数学<br /><em>试讲资料库</em></h1>
          <p className="hero-lead">逐节问题驱动教案。每节先锁定真正驱动知识产生的问题，再给出真实情境、递进问题链、教学流程图、完整试讲稿与板书。</p>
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
            <span><strong>{sections.length}</strong>节问题驱动课</span>
            <span><strong>{sections.length * 2}</strong>份问题驱动教案</span>
            <span><strong>{sections.length}</strong>张教学流程图</span>
            <span><strong>{researchCaseCount}</strong>节论文课例改编</span>
          </div>
        </div>
        <div className="hero-card" aria-label="示例试讲节奏">
          <div className="hero-card-top"><span>今日建议</span><strong>稳住</strong></div>
          <p>一节好试讲，不是问题越多越好，而是有一个真问题贯穿始终</p>
          <ol>
            <li><span>01</span><div><b>提出真问题</b><small>说明为什么需要新知识</small></div><time>1′</time></li>
            <li><span>02</span><div><b>分析并再创造</b><small>大胆猜测，小心求证</small></div><time>7′</time></li>
            <li><span>03</span><div><b>固化与运用</b><small>用变式检验适用边界</small></div><time>4′</time></li>
          </ol>
          <button onClick={() => { const candidate = sections[Math.floor(Math.random() * sections.length)]; setSelectedId(candidate.id); setTimeout(startPractice, 0); }}>随机抽一节练习</button>
          <p className="hero-encouragement">不用一次讲得完美。今天比昨天多讲清一个问题，就是扎实的进步。</p>
        </div>
      </section>

      <section className="library" id="library">
        <div className="section-heading">
          <div><p className="eyebrow">问题驱动课题库</p><h2>从要解决的问题进入</h2></div>
          <p>教材目录仅承担定位功能；每节的核心是驱动问题、学生分析、严谨求证与迁移运用。</p>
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
                    <span><i></i>问题链 + 流程图</span>
                    {practiced.includes(section.id) && <span className="done">已练</span>}
                    <button onClick={() => { setSelectedId(section.id); setReaderMode("script"); document.getElementById("case-reader")?.scrollIntoView({ behavior: "smooth" }); }}>查看讲稿 →</button>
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
            <div className="problem-badges">
              <span>{teachingCase.problemOrigin}</span>
              <span>四环节问题驱动</span>
              {teachingCase.bookReference && <span className="book-badge">书中案例转化</span>}
              {teachingCase.researchCase && <span className="research-badge">论文课例改编</span>}
            </div>
          </div>
          <div className="reader-actions">
            <button className={favorites.includes(selected.id) ? "favorite active" : "favorite"} onClick={() => toggleFavorite(selected.id)} aria-pressed={favorites.includes(selected.id)}>{favorites.includes(selected.id) ? "★ 已收藏" : "☆ 收藏本节"}</button>
            <button className="primary" onClick={startPractice}>▶ 开始练习</button>
          </div>
        </div>

        <div className="case-switch" aria-label="选择参考讲稿">
          {(["textbook", "inquiry"] as CaseKind[]).map((kind) => {
            const item = createCase(selected, kind);
            const isActive = caseKind === kind;
            return (
              <button type="button" key={kind} className={isActive ? "active" : ""} onClick={() => setCaseKind(kind)} aria-pressed={isActive}>
                <span>{item.tag}</span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
                <em>{isActive ? "✓ 当前选择" : "点击切换"}</em>
              </button>
            );
          })}
        </div>

        <div className="reader-shell">
          <div className="case-selection-status" role="status" aria-live="polite">
            <span>当前讲稿</span>
            <strong>{teachingCase.title}</strong>
            <p>
              {caseKind === "textbook"
                ? teachingCase.researchCase
                  ? "采用已核对论文课例的对应路径，突出研究依据与教材落点。"
                  : "沿教材知识发生顺序推进，适合结构稳妥、表达完整的试讲。"
                : "从学生观察、猜想和追问出发，突出课堂生成与探究过程。"}
            </p>
          </div>
          <div className="reader-tabs" role="tablist">
            {([
              ["script", "完整讲稿"],
              ["rescue", "课堂提要"],
              ["flow", "教学流程图"],
              ["timeline", "试讲流程"],
              ["sources", "来源与审核"],
            ] as [ReaderMode, string][]).map(([mode, label]) => <button key={mode} className={readerMode === mode ? "active" : ""} onClick={() => setReaderMode(mode)} role="tab" aria-selected={readerMode === mode}>{label}</button>)}
          </div>

          <div className="reader-content case-content-refresh" key={`${selected.id}-${caseKind}-${readerMode}`}>
            {readerMode === "rescue" && (
              <div className="rescue-grid">
                <article className="rescue-opening"><span>本方案的驱动问题</span><h3>{teachingCase.pathway.driverQuestion}</h3><p>{teachingCase.pathway.entryContext}</p></article>
                <article><span>递进问题链</span><ol>{teachingCase.questions.map((question, index) => <li key={question}><b>Q{index + 1}</b>{question}</li>)}</ol></article>
                <article><span>过渡语</span>{teachingCase.transitions.map((transition) => <blockquote key={transition}>“{transition}”</blockquote>)}</article>
                <article className="board-card"><span>板书骨架</span><div className="board"><b>{selected.code} {selected.title}</b><p>一、情境与问题</p><p>二、{selected.board}</p><p>三、例题与反思</p></div></article>
                <article className="pitfall"><span>最容易失分</span><h3>{selected.pitfall}</h3><p>先说清对象与条件，再写符号和结论；无生试讲也要留出学生思考、回答和追问的空间。</p></article>
              </div>
            )}

            {readerMode === "flow" && (
              <div className="flowchart">
                <div className="flowchart-head">
                  <div>
                    <span>贯穿全课的驱动问题</span>
                    <h3>{teachingCase.pathway.driverQuestion}</h3>
                  </div>
                  <strong>{teachingCase.problemOrigin}</strong>
                </div>
                <div className="flowchart-track" aria-label={`${selected.title}教学流程图`}>
                  <article>
                    <span>01</span>
                    <small>问题情境</small>
                    <h3>{caseKind === "inquiry" ? "隐去课题，先让学生提问" : "回扣旧知，明确学习缺口"}</h3>
                    <p>{teachingCase.pathway.entryContext}</p>
                    <em>价值检验：生活、科学或数学意义至少具备一项</em>
                  </article>
                  <i aria-hidden="true">→</i>
                  <article>
                    <span>02</span>
                    <small>问题分析</small>
                    <h3>观察比较，形成猜想</h3>
                    <p>{teachingCase.pathway.learningAction}。</p>
                    <em>{caseKind === "inquiry" ? "学生生成：提出问题、比较方案、修正猜想" : "教材建构：唤醒旧知、规范表达、形成方法"}</em>
                  </article>
                  <i aria-hidden="true">→</i>
                  <article>
                    <span>03</span>
                    <small>问题解决</small>
                    <h3>选择表示，小心求证</h3>
                    <p>{teachingCase.design.evidence}。</p>
                    <em>教师作用：追问依据，补足条件，规范表达</em>
                  </article>
                  <i aria-hidden="true">→</i>
                  <article>
                    <span>04</span>
                    <small>固化与运用</small>
                    <h3>{caseKind === "inquiry" ? "比较方案，学生创编变式" : "教师示范，规范迁移方法"}</h3>
                    <p>{teachingCase.pathway.exampleTask}</p>
                    <em>{teachingCase.pathway.boundaryTask}。</em>
                  </article>
                </div>
                <div className="flowchart-loop">
                  <b>课堂闭环</b>
                  <span>变式或反例暴露新问题后，回到“分析—求证”，让流程保持弹性，而不是机械走完四步。</span>
                </div>
                {teachingCase.bookReference && (
                  <aside className="book-adaptation">
                    <span>书中案例转化</span>
                    <h3>{teachingCase.bookReference.caseTitle}</h3>
                    <p>{teachingCase.bookReference.adaptation}</p>
                    <small>对应《问题驱动的中学数学课堂教学》{teachingCase.bookReference.chapter}</small>
                  </aside>
                )}
                {teachingCase.researchCase && (() => {
                  const source = researchReferenceForId(teachingCase.researchCase.sourceId);
                  return source ? (
                    <aside className="research-adaptation">
                      <span>论文课例改编 · {source.evidence}</span>
                      <h3>{teachingCase.researchCase.caseTitle}</h3>
                      <p>{teachingCase.researchCase.adaptation}</p>
                      <small>{source.authors}：《{source.title}》，{source.venue}</small>
                    </aside>
                  ) : null;
                })()}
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
                <div className="script-note"><b>本方案主线</b> {teachingCase.problemOrigin}：“{teachingCase.pathway.driverQuestion}”<br />板书路径：{teachingCase.pathway.boardLine}</div>
                <section className="interview-brief">
                  <div><span>教学目标</span><ul>{teachingCase.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></div>
                  <div><span>教学重点</span><p>{teachingCase.keyPoint}</p></div>
                  <div><span>教学难点</span><p>{teachingCase.difficulty}</p></div>
                  <div><span>素养落点</span><p>{teachingCase.literacy}</p></div>
                </section>
                {teachingCase.scriptBlocks.map((block) => (
                  <section className="script-block" key={block.title}>
                    <h3>{block.title}</h3>
                    {block.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  </section>
                ))}
                <aside className="script-encouragement">
                  <b>给正在练习的你</b>
                  <p>试讲不是背得一字不差，而是让评委看见你能把数学讲明白、把学生带进来。哪怕中间停顿一下，只要沿着核心问题继续推进，你就在完成一节真实的课。</p>
                </aside>
              </article>
            )}

            {readerMode === "sources" && (
              <div className="source-list">
                <div className="audit-banner"><b>内容状态：问题驱动重构</b><span>真问题已定位 · 四环节已闭合 · 变式边界已设置</span></div>
                <article className="book-source">
                  <span>核心方法来源</span>
                  <h3>《问题驱动的中学数学课堂教学》</h3>
                  <p>曹广福、张蜀青著。站内提炼并贯彻“驱动问题不等于问题链”“真情境”“问题分析重于答案呈现”“大胆猜测、小心求证”“固化与运用”五项原则。</p>
                  {teachingCase.bookReference
                    ? <small>本节直接转化：{teachingCase.bookReference.chapter}《{teachingCase.bookReference.caseTitle}》</small>
                    : <small>本节依据全书方法自行设计，未标作书中原有案例。</small>}
                </article>
                {teachingCase.researchCase ? (() => {
                  const source = researchReferenceForId(teachingCase.researchCase.sourceId);
                  return source ? (
                    <article className="case-source">
                      <span>本节对应论文课例 · {source.evidence}</span>
                      <h3>{teachingCase.researchCase.caseTitle}</h3>
                      <p>{teachingCase.researchCase.adaptation}</p>
                      <a href={source.url} target="_blank" rel="noreferrer">{source.authors}：《{source.title}》 ↗</a>
                    </article>
                  ) : null;
                })() : (
                  <div className="original-note">
                    <b>本节为方法论原创设计</b>
                    <span>未发现并核对到与本节完全对应的高质量论文全文，因此不冒充“论文课例”。</span>
                  </div>
                )}
                <p className="source-intro">研究文献经过来源分级；普通教案站、商业培训站和来源不清的期刊已从案例库移除。</p>
                {RESEARCH_REFERENCES.map((source) => (
                  <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
                    <span>↗</span>
                    <div>
                      <strong>{source.title}</strong>
                      <small>{source.authors} · {source.venue}</small>
                      <em>{source.quality} · {source.evidence}</em>
                      <p>{source.use}</p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="method" id="method">
        <div><p className="eyebrow">问题驱动方法</p><h2>不是多问几个问题，而是让知识在解决真问题中产生</h2></div>
        <div className="method-grid">
          {METHOD_PRINCIPLES.slice(0, 4).map((principle, index) => (
            <article key={principle.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{principle.title}</h3><p>{principle.detail}</p></article>
          ))}
          <article><span>05</span><h3>{METHOD_PRINCIPLES[4].title}</h3><p>{METHOD_PRINCIPLES[4].detail}</p></article>
          <div className="rule-evidence">
            <b>每节课的统一审核线</b>
            <p>驱动问题是否解释知识为何需要；情境是否真实有效；是否给学生留下分析与猜想；求证是否严谨；例题与变式是否检验了适用边界。</p>
            <a href="https://www.heyuan.gov.cn/bmjy/hysrlzyhshbzj/gggs/content/post_703830.html" target="_blank" rel="noreferrer">河源市：试讲不超过 12 分钟 ↗</a>
            <a href="https://jnjy.jining.gov.cn/art/2026/5/7/art_14566_2711005.html" target="_blank" rel="noreferrer">济宁市：采用说课形式不得分 ↗</a>
          </div>
        </div>
      </section>

      <section className="textbook-lookup" id="textbooks">
        <div className="textbook-compact-copy">
          <p className="eyebrow">教材辅助入口</p>
          <h2>只用于核对知识边界</h2>
          <p>课堂设计以问题驱动为主；需要核对原教材时，再进入国家中小学智慧教育平台。</p>
        </div>
        <div className="textbook-compact-links">
          {TEXTBOOKS.map((book) => (
            <a key={book.id} href={textbookUrl(book.contentId)} target="_blank" rel="noreferrer">
              <strong>{book.title}</strong>
              <span>{book.pages}页 · 打开 ↗</span>
            </a>
          ))}
        </div>
      </section>

      <footer>
        <div className="brand"><span className="brand-mark">讲</span><span><strong>十二分</strong><small>高中数学试讲库</small></span></div>
        <p>用于个人备考与教学研究。外部资源版权归原作者及发布机构所有。</p>
        <a href="#top">回到顶部 ↑</a>
      </footer>

      {timerOpen && (
        <div className="practice-overlay" role="dialog" aria-modal="true" aria-label="试讲计时练习">
          <div className="practice-modal">
            <button className="modal-close" onClick={() => { setTimerOpen(false); setRunning(false); }} aria-label="关闭练习">×</button>
            <p className="eyebrow">{selected.code} · {teachingCase.title}</p>
            <h2>{selected.title}</h2>
            <div className={remaining <= 120 ? "clock warning" : "clock"}>{formatClock(remaining)}</div>
            <div className="clock-progress"><i style={{ width: `${((720 - remaining) / 720) * 100}%` }}></i></div>
            <div className="practice-prompt">
              <small>{revealLevel === 0 ? "先独立讲，卡住时再逐层揭示" : `已打开第 ${revealLevel} 层提示`}</small>
              {revealLevel === 0 && <p className="practice-encouragement">慢一点也没关系。先把第一句话说出来，课堂就开始了。</p>}
              {revealLevel >= 1 && <p><b>下一步目标：</b>围绕“{selected.focus}”推进到核心概念或结论。</p>}
              {revealLevel >= 2 && <p><b>建议追问：</b>{teachingCase.questions[Math.min(1, teachingCase.questions.length - 1)]}</p>}
              {revealLevel >= 3 && <p><b>可直接接上：</b>“{teachingCase.transitions[0]}”随后进入任务：{teachingCase.pathway.exampleTask}</p>}
            </div>
            <div className="practice-controls">
              <button className="secondary" onClick={() => setRevealLevel((level) => Math.min(3, level + 1))} disabled={revealLevel >= 3}>我卡住了 · 给一点提示</button>
              <button className="primary" onClick={() => setRunning((value) => !value)}>{running ? "暂停" : remaining < 720 ? "继续" : "开始计时"}</button>
            </div>
            <button className="finish" onClick={finishPractice}>结束并标记为已练</button>
            <p className="modal-encouragement">每一次完整开口，都在让下一次更从容。</p>
          </div>
        </div>
      )}
    </main>
  );
}
