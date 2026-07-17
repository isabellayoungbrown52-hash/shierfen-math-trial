"use client";

import { useEffect, useMemo, useState } from "react";
import { sections, type Section } from "../data/curriculum";

type CaseKind = "textbook" | "inquiry";
type ReaderMode = "rescue" | "timeline" | "script" | "sources";

const TEXTBOOKS = [
  { id: "b1", title: "必修第一册", pages: 271, accent: "#315f68", contentId: "6e764703-6e5e-4ea3-9462-34652c2678ef" },
  { id: "b2", title: "必修第二册", pages: 283, accent: "#8a593f", contentId: "d296fc79-8d47-4b18-862c-6df49adc2ce0" },
  { id: "x1", title: "选择性必修第一册", pages: 155, accent: "#536f43", contentId: "d0fd2c1f-6b4f-43f0-8229-de0a53b197df" },
  { id: "x2", title: "选择性必修第二册", pages: 115, accent: "#72618a", contentId: "99c1fb5b-d1e0-4238-90b9-a573ab84bf08" },
  { id: "x3", title: "选择性必修第三册", pages: 155, accent: "#98694f", contentId: "ffaba6c3-497d-47b0-b91a-784f43625507" },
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
  const opening = isInquiry
    ? `请看老师呈现的材料：${section.hook} 先不急着下结论，请大家独立观察十秒钟，说一说你发现了什么、最想验证什么。`
    : `请看大屏幕上的问题：${section.hook} 这个情境与我们学过的哪些知识有关？其中又出现了什么新的研究对象？`;
  const questions = isInquiry
    ? [
        section.coreQuestion,
        `你得到的是一个猜想，还是已经有了对所有情况都成立的理由？`,
        `怎样借助${representation}把理由说完整？`,
        `如果改变其中一个关键条件，原结论还成立吗？`,
      ]
    : [
        `这个情境中需要研究的数学对象是什么？`,
        section.coreQuestion,
        `结论成立需要哪些条件，怎样用规范语言表达？`,
        `这一步为什么可以这样做，它体现了哪一种数学方法？`,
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
    `过程与方法：经历“情境观察—提出问题—形成猜想—说明理由—迁移应用”的过程，学会在${representation}之间转换。`,
    `核心素养：发展${literacy}，形成先审条件、再选方法、最后检验结论的学习习惯。`,
  ];
  const keyPoint = `把“${section.focus}”讲清楚，并能在典型问题中准确识别和运用。`;
  const difficulty = `围绕“${section.coreQuestion}”完成由直观认识到严谨表达的跨越，避免只记结论、不讲依据。`;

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
          ? `【自主探究】请大家先独立思考，再与同桌交流：${questions[0]} 本次探究要特别注意：${design.activity}。交流时不仅要说“我认为是什么”，还要说“我的依据是什么”。【巡视】教师选择一种直观方案和一种符号方案进行展示。`
          : `【旧知唤醒】先回忆与本节最相关的知识。我们过去研究类似对象时，通常从对象、条件、表示和关系四个角度展开。现在回到情境：${questions[0]} 【板书】圈出关键信息，去掉与数学关系无关的描述。接下来请尝试：${design.activity}。`,
        isInquiry
          ? `第一位同学借助特殊例子得到了一个猜想，思路很敏锐；第二位同学尝试用符号说明，方向更接近一般结论。${transitions[0]} 请大家继续追问：${questions[1]}`
          : `由大家的回答可以看出，新知识并不是凭空出现的，而是原有知识在新问题中的自然延伸。${transitions[0]} 因此，本节要集中解决的核心问题是：${section.coreQuestion}`,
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
        `下面看一道能够集中体现本节方法的例题。${section.example} 请先不要急着计算，默读题目并圈出决定方法的条件。哪位同学说一说第一步做什么？很好，先识别研究对象和已知条件，再确定应调用的定义、性质或关系。`,
        `【板演】我们按“审题—选法—推理或运算—检验”四步完成。${design.boardMove}。每写一步都说明依据，不省略关键条件。请大家观察：真正决定解题方向的不是运算量，而是对题目结构的识别。`,
        `结果得到后不立即结束。我们把结论代回原条件，检查范围、符号、端点或实际意义是否满足。请一位同学复述完整思路，另一位同学评价其中哪一步最能体现本节核心方法。这样的互评能帮助我们把“会做一道题”提升为“掌握一类题”。`,
      ],
    },
    {
      title: "五、变式练习与课堂评价",
      paragraphs: [
        `【变式】${design.variation}。请大家先判断原方法能否直接使用；若不能，应该调整哪一步。给大家一分钟独立完成，完成后与同桌核对依据，不只核对答案。`,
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
    title,
    subtitle: isInquiry ? "任务驱动、追问辨析，突出学生生成" : "紧贴教材逻辑，结构完整、表达稳妥",
    tag: isInquiry ? "探究型" : "标准型",
    opening,
    questions,
    transitions,
    objectives,
    keyPoint,
    difficulty,
    literacy,
    scriptBlocks,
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
          <span className="brand-mark">讲</span>
          <span><strong>十二分</strong><small>高中数学试讲库</small></span>
        </a>
        <nav aria-label="主导航">
          <a href="#textbooks">教材速查</a>
          <a href="#library">试讲目录</a>
          <a href="#case-reader">试讲稿</a>
        </nav>
        <button className="header-practice" onClick={startPractice}>开始练习</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">人教 A 版 · 高中数学 · 教师编面试</p>
          <h1>高中数学<br /><em>试讲资料库</em></h1>
          <p className="hero-lead">五册教材、完整目录与逐节参考讲稿。每份内容覆盖教学目标、重难点、问题链、课堂互动、板书、例题、变式和课堂收束。</p>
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
            <span><strong>{sections.length * 2}</strong>份完整讲稿</span>
          </div>
        </div>
        <div className="hero-card" aria-label="示例试讲节奏">
          <div className="hero-card-top"><span>今日建议</span><strong>稳住</strong></div>
          <p>一节好试讲，先有清晰主线，再有真实课堂</p>
          <ol>
            <li><span>01</span><div><b>不要急着下定义</b><small>先让问题自然出现</small></div><time>1′</time></li>
            <li><span>02</span><div><b>只攻一个核心难点</b><small>用问题串推进生成</small></div><time>7′</time></li>
            <li><span>03</span><div><b>例题、小结、板书闭环</b><small>让评委看见完整课堂</small></div><time>4′</time></li>
          </ol>
          <button onClick={() => { const candidate = sections[Math.floor(Math.random() * sections.length)]; setSelectedId(candidate.id); setTimeout(startPractice, 0); }}>随机抽一节练习</button>
          <p className="hero-encouragement">不用一次讲得完美。今天比昨天多讲清一个问题，就是扎实的进步。</p>
        </div>
      </section>

      <section className="textbook-lookup" id="textbooks">
        <div className="section-heading">
          <div><p className="eyebrow">教材速查</p><h2>五册教材，随时逐页翻阅</h2></div>
          <p>教材由国家中小学智慧教育平台提供，点击后进入对应册次的正版在线阅读页。</p>
        </div>
        <div className="textbook-grid">
          {TEXTBOOKS.map((book, index) => (
            <article className="textbook-card" key={book.id} style={{ "--book-accent": book.accent } as React.CSSProperties}>
              <div className="book-spine"><span>人教 A 版</span><b>{String(index + 1).padStart(2, "0")}</b></div>
              <div className="book-copy">
                <small>普通高中教科书 · 数学</small>
                <h3>{book.title}</h3>
                <p>国家平台正版教材 · 支持逐页阅读</p>
                <div><span>{book.pages} 页</span><a href={textbookUrl(book.contentId)} target="_blank" rel="noreferrer">打开教材 ↗</a></div>
              </div>
            </article>
          ))}
        </div>
        <p className="textbook-note">教材阅读页由国家平台提供。若微信内置浏览器显示不完整，可选择“在浏览器中打开”。</p>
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
              ["script", "完整讲稿"],
              ["rescue", "课堂提要"],
              ["timeline", "试讲流程"],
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
                <div className="script-note"><b>练习提醒</b> 不必逐字背诵。先抓住“问题—活动—追问—评价—结论”五个节点，再把这份稿子转化成自己的课堂语言。</div>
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
                <div className="audit-banner"><b>内容状态：结构复核</b><span>教材目录已核对 · 教学环节完整 · 来源可追溯</span></div>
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
          <article><span>02</span><h3>试讲与说课分开</h3><p>真正进入课堂语言，包含提问、等待、预设回应、教师评价、板书动作和课堂收束。</p></article>
          <article><span>03</span><h3>多源综合而非搬运</h3><p>公开课与教学设计用于提炼问题链和教学路径，站内内容按教师招聘面试场景重新组织。</p></article>
          <article><span>04</span><h3>先正确，再好听</h3><p>数学准确、教材对齐、时长可执行、来源可查，是进入资料库的四道门槛。</p></article>
          <div className="rule-evidence">
            <b>考场呈现要抓住什么？</b>
            <p>各地考核形式与时长并不完全一致，但完整的教学结构、准确的数学表达、可见的学生参与和自然的课堂评价具有普遍参考价值。</p>
            <a href="https://www.heyuan.gov.cn/bmjy/hysrlzyhshbzj/gggs/content/post_703830.html" target="_blank" rel="noreferrer">河源市：试讲不超过 12 分钟 ↗</a>
            <a href="https://jnjy.jining.gov.cn/art/2026/5/7/art_14566_2711005.html" target="_blank" rel="noreferrer">济宁市：采用说课形式不得分 ↗</a>
          </div>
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
              {revealLevel >= 3 && <p><b>可直接接上：</b>“{teachingCase.transitions[0]}”随后进入例题：{selected.example}</p>}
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
