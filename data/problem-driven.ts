import type { Section } from "./curriculum";

export type ProblemOrigin = "本原性问题" | "派生性问题";

export interface BookReference {
  chapter: string;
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

export function problemOriginFor(section: Section): ProblemOrigin {
  const topic = `${section.chapter}${section.title}`;
  return /运算|性质|公式|表示|基本关系|应用|数学归纳法|计数原理/.test(topic)
    ? "派生性问题"
    : "本原性问题";
}
