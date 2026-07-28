import type { Section } from "./curriculum";

export type ProblemOrigin = "本原性问题" | "派生性问题";

export interface BookReference {
  chapter: string;
  caseTitle: string;
  adaptation: string;
}

export interface ResearchReference {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: string;
  quality: string;
  evidence: "全文已核对" | "官方作者页与附件已核对" | "官方学位信息已核对" | "期刊题录已核对";
  url: string;
  use: string;
}

export interface ResearchCase {
  sourceId: string;
  caseTitle: string;
  adaptation: string;
}

const BOOK_REFERENCES: Record<string, BookReference> = {
  "b1-1-1": {
    chapter: "第5章·案例1",
    caseTitle: "集合",
    adaptation: "沿用“从对象能否组成集合开始辨析”的问题路径，保留确定性、互异性、无序性和表示方法的连续追问。",
  },
  "b1-2-2": {
    chapter: "第4章",
    caseTitle: "基本不等式同课异构",
    adaptation: "从真实最值任务进入，在比较与猜想后再完成证明，并把取等条件作为问题解决的一部分。",
  },
  "b1-3-1": {
    chapter: "第5章·案例3—4",
    caseTitle: "函数概念与函数表示法",
    adaptation: "从变量之间的确定对应抽象函数，用定义域、对应关系和值域检验概念，再在多种表示间转换。",
  },
  "b1-3-2": {
    chapter: "第5章·案例5—7",
    caseTitle: "函数的单调性、最值与奇偶性",
    adaptation: "先由图象和实例形成直觉，再把直观判断转化为对任意对象成立的定义与论证。",
  },
  "b1-4-3": {
    chapter: "第5章·案例8",
    caseTitle: "对数",
    adaptation: "从简化大数乘法的数学需要出发，让对数作为解决问题的新运算自然产生，而不是从定义直接起步。",
  },
  "b1-4-5": {
    chapter: "第5章·案例9—11",
    caseTitle: "函数零点、二分法与增长模型",
    adaptation: "贯通方程根、图象交点和函数零点；用区间不断缩小呈现二分思想，并在模型比较中回到实际解释。",
  },
  "b1-5-1": {
    chapter: "第3章·3.2.2",
    caseTitle: "任意角、弧度制与任意角三角函数",
    adaptation: "把三个概念组织为知识链，以复合旋转和曲线运动的度量需要驱动概念连续生成。",
  },
  "x2-5-1": {
    chapter: "第1章·1.4.3；第6章·6.2.1",
    caseTitle: "导数概念课案例与评析",
    adaptation: "由平均变化率逼近瞬时变化率，连接速度、切线、敏感度等真实问题，突出从特殊现象抽象共同结构。",
  },
  "x2-5-3": {
    chapter: "第1章·1.4.3；第6章·6.2",
    caseTitle: "变化率、最值与导数应用",
    adaptation: "把导数用于解释变化和优化，使运算服务于问题判断，避免把导数课压缩成机械求导。",
  },
};

export const RESEARCH_REFERENCES: ResearchReference[] = [
  {
    id: "core-literacy-chain",
    title: "指向数学核心素养的问题链教学设计",
    authors: "丁福军、张维忠、唐恒钧",
    venue: "《教育科学研究》2021年第9期，62—66页",
    year: "2021",
    quality: "教育类核心期刊 · 全国教育科学规划教育部重点课题成果",
    evidence: "全文已核对",
    url: "https://mypage.zjnu.edu.cn/system/resource/tsites/download.jsp?ap=lwyfj&fid=1402&fl=%2F_vsl%2F092F8088CD423B7DAA3F96E92AA1AC51%2F8E7B82D6%2F16E7CF&tid=5794",
    use: "用于确立“核心观念—主干问题—序列化子问题”的设计骨架，并直接校准导数概念课的问题链。",
  },
  {
    id: "deep-understanding-chain",
    title: "基于深度理解的问题链教学",
    authors: "唐恒钧、张维忠、陈碧芬",
    venue: "《教育发展研究》2020年第4期，53—57页",
    year: "2020",
    quality: "CSSCI来源期刊 · 浙江师范大学数学教育研究团队",
    evidence: "官方作者页与附件已核对",
    url: "https://mypage.zjnu.edu.cn/ZWZ/zh_CN/lwcg/15552/content/13449.htm",
    use: "用于检查问题之间是否形成知识关联、是否真正让学生参与建构，而非停留在密集问答。",
  },
  {
    id: "effective-chain-lesson",
    title: "基于问题链的中学数学有效教学研究——一项课例研究的启示",
    authors: "唐恒钧、Hazel Tan、徐元根等",
    venue: "《数学教育学报》2018年第3期，30—34、44页",
    year: "2018",
    quality: "数学教育权威期刊 · 课例研究",
    evidence: "期刊题录已核对",
    url: "https://mypage.zjnu.edu.cn/ZWZ/zh_CN/lwcg/15552/list/index.htm",
    use: "用于审核问题链的起点、延伸与提炼功能，避免把若干问题机械串联。",
  },
  {
    id: "ecnu-chain-thesis",
    title: "基于数学核心素养的问题链教学设计研究",
    authors: "裘嘉静（指导教师：刘俊平）",
    venue: "华东师范大学数学科学学院教育硕士学位论文",
    year: "2022",
    quality: "教育部直属“双一流”师范大学硕士论文",
    evidence: "官方学位信息已核对",
    url: "https://math.ecnu.edu.cn/gg/20220415_2022nsbnzsdbgg.pdf",
    use: "目前只作高质量研究线索，不从未取得的全文中搬用或臆造课例。",
  },
  {
    id: "shzu-concept-thesis",
    title: "基于问题驱动的高中数学概念教学研究",
    authors: "徐琴琴",
    venue: "石河子大学硕士学位论文",
    year: "2023",
    quality: "“双一流”高校硕士论文 · 补充课例来源",
    evidence: "全文已核对",
    url: "https://lwtj.shzu.edu.cn/openfile?dbid=72&lwsing=10be5d583590c352ba99f23acadcecf9&objid=57_57_53_56_50",
    use: "只用于全文中确有教学设计的函数概念、平面向量概念、椭圆及其标准方程三节，不外推到其他课题。",
  },
];

const RESEARCH_CASES: Record<string, ResearchCase> = {
  "b1-3-1": {
    sourceId: "shzu-concept-thesis",
    caseTitle: "函数的概念",
    adaptation: "保留从具体对应关系抽象共同特征、用反例辨析定义域与对应关系、再回到多种表示的概念生成路径，并压缩为12分钟试讲节奏。",
  },
  "b2-6-1": {
    sourceId: "shzu-concept-thesis",
    caseTitle: "平面向量的概念",
    adaptation: "以既有位移与力的经验为认知起点，通过“只有大小是否足够描述”制造必要冲突，再比较数量与向量的本质差别。",
  },
  "x1-3-1": {
    sourceId: "shzu-concept-thesis",
    caseTitle: "椭圆及其标准方程",
    adaptation: "让学生经历轨迹生成、关键不变量发现、定义边界辨析和坐标化表达，避免直接给出椭圆定义与标准方程。",
  },
  "x2-5-1": {
    sourceId: "core-literacy-chain",
    caseTitle: "变化率与导数主干问题",
    adaptation: "沿用论文中由跳水瞬时速度、曲线切线斜率到一般函数瞬时变化率的递进结构，突出平均变化率向瞬时变化率的自然过渡。",
  },
};

export const METHOD_PRINCIPLES = [
  {
    title: "先找驱动问题",
    detail: "先回答概念或原理为何产生、解决什么问题，再设计课堂提问；问题链只是推进工具，不能替代驱动问题。",
  },
  {
    title: "只用真情境",
    detail: "情境至少具有生活意义、科学价值或数学价值之一；不为“生活化”虚构与数学本质无关的故事。",
  },
  {
    title: "把分析留给学生",
    detail: "观察、比较、猜想、反例与辨析是课堂的思想发生处；先大胆猜测，再小心求证。",
  },
  {
    title: "让知识完成再创造",
    detail: "从学生已有的生活现实或数学现实出发，把数学家的发现过程转译为学生能够经历的认知过程。",
  },
  {
    title: "固化并检验边界",
    detail: "用定义、证明、算法和规范表达固化新知，再以例题、变式和反例检验适用条件。",
  },
];

export function bookReferenceFor(section: Section) {
  return BOOK_REFERENCES[section.id] ?? null;
}

export function researchCaseFor(section: Section) {
  return RESEARCH_CASES[section.id] ?? null;
}

export function researchReferenceForId(id: string) {
  return RESEARCH_REFERENCES.find((source) => source.id === id) ?? null;
}

export function problemOriginFor(section: Section): ProblemOrigin {
  const topic = `${section.chapter}${section.title}`;
  return /运算|性质|公式|表示|基本关系|应用|数学归纳法|计数原理/.test(topic)
    ? "派生性问题"
    : "本原性问题";
}
