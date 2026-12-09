/* 知识图谱（先修地图）—— 手工整理，不引外部数据集。
   节点：{ id, name, subj: math|zh|en, grade: 1~9, prereq: [id,…] }
   语义：prereq 里的节点是学本节点前该先练熟的「先修」；空数组 = 根节点。
   学段：1~6 = 小学（按年级细粒度，id 前缀 g1~g6），7/8/9 = 初中。
   elem-* 是「小学综合锚点」：把小学细粒度节点综合成中学链能挂的根（cuoti / exam 经
   assets/kmap-diag.js 按 kind / 技能点挂到这些锚点做诊断），先修指向小学细节点，
   于是「小学细链 → 综合锚点 → 初中链」连成一整张图。
   用途：graph/ 查看页（自查自学计划）；cuoti / exam 诊断（kind / 技能点 → 节点 → 先修链提示；
   review 词表是自由文本，映射不了节点，不接）。
   边宁缺毋错：拿不准的先修不写，错边比没边更误导。 */
(function (global) {
  'use strict';

  global.KMAP = {
    nodes: [
      /* ---------- 小学 · 一年级 ---------- */
      { id: 'g1-count', name: '数一数 · 1~5 的认识与书写', subj: 'math', grade: 1, prereq: [] },
      { id: 'g1-compare', name: '比多少与大小比较', subj: 'math', grade: 1, prereq: ['g1-count'] },
      { id: 'g1-pos', name: '位置 · 上下前后左右', subj: 'math', grade: 1, prereq: [] },
      { id: 'g1-solid', name: '立体图形的认识', subj: 'math', grade: 1, prereq: [] },
      { id: 'g1-clock', name: '认识钟表 · 整时与半时', subj: 'math', grade: 1, prereq: ['g1-count'] },
      { id: 'g1-add10', name: '10 以内数的组成与加减', subj: 'math', grade: 1, prereq: ['g1-count'] },
      { id: 'g1-pattern', name: '找规律', subj: 'math', grade: 1, prereq: ['g1-compare'] },
      { id: 'g1-sub20', name: '20 以内退位减法', subj: 'math', grade: 1, prereq: ['g1-add10'] },
      { id: 'g1-shape2', name: '平面图形的认识', subj: 'math', grade: 1, prereq: ['g1-solid'] },
      { id: 'g1-classify', name: '分类与整理', subj: 'math', grade: 1, prereq: [] },
      { id: 'g1-num100', name: '100 以内数的认识 · 数位与组成', subj: 'math', grade: 1, prereq: ['g1-add10'] },
      { id: 'g1-money', name: '人民币的认识与简单计算', subj: 'math', grade: 1, prereq: ['g1-add10'] },
      { id: 'g1-add100', name: '100 以内加减法 · 口算与竖式', subj: 'math', grade: 1, prereq: ['g1-num100', 'g1-sub20'] },

      /* ---------- 小学 · 二年级 ---------- */
      { id: 'g2-len', name: '长度单位 · 厘米米与线段', subj: 'math', grade: 2, prereq: [] },
      { id: 'g2-add100v', name: '100 以内加减法 · 竖式与连加连减', subj: 'math', grade: 2, prereq: ['g1-add100'] },
      { id: 'g2-angle', name: '角的初步认识 · 直角锐角钝角', subj: 'math', grade: 2, prereq: [] },
      { id: 'g2-mult0', name: '乘法的初步认识', subj: 'math', grade: 2, prereq: ['g1-add10'] },
      { id: 'g2-observe', name: '观察物体 · 前面上面左面', subj: 'math', grade: 2, prereq: ['g1-solid'] },
      { id: 'g2-table', name: '表内乘法 · 乘法口诀', subj: 'math', grade: 2, prereq: ['g2-mult0'] },
      { id: 'g2-div0', name: '除法的初步认识 · 平均分', subj: 'math', grade: 2, prereq: ['g2-table'] },
      { id: 'g2-num1w', name: '万以内数的认识', subj: 'math', grade: 2, prereq: ['g1-num100'] },
      { id: 'g2-gram', name: '克与千克', subj: 'math', grade: 2, prereq: ['g2-len'] },
      { id: 'g2-move', name: '图形的运动 · 平移旋转轴对称初步', subj: 'math', grade: 2, prereq: ['g1-shape2'] },
      { id: 'g2-data', name: '数据收集整理', subj: 'math', grade: 2, prereq: ['g1-classify'] },

      /* ---------- 小学 · 三年级 ---------- */
      { id: 'g3-time', name: '时、分、秒', subj: 'math', grade: 3, prereq: ['g1-clock'] },
      { id: 'g3-measure', name: '测量 · 毫米分米千米吨', subj: 'math', grade: 3, prereq: ['g2-len'] },
      { id: 'g3-add1w', name: '万以内加减法 · 笔算', subj: 'math', grade: 3, prereq: ['g2-add100v', 'g2-num1w'] },
      { id: 'g3-times', name: '倍的认识', subj: 'math', grade: 3, prereq: ['g2-div0', 'g2-table'] },
      { id: 'g3-mult1', name: '多位数乘一位数', subj: 'math', grade: 3, prereq: ['g2-table', 'g3-add1w'] },
      { id: 'g3-perim', name: '长方形正方形的周长', subj: 'math', grade: 3, prereq: ['g2-len', 'g3-add1w'] },
      { id: 'g3-frac0', name: '分数的初步认识', subj: 'math', grade: 3, prereq: ['g2-div0'] },
      { id: 'g3-dir', name: '位置与方向 · 八个方向', subj: 'math', grade: 3, prereq: ['g1-pos'] },
      { id: 'g3-div1', name: '除数是一位数的除法', subj: 'math', grade: 3, prereq: ['g2-div0', 'g2-table'] },
      { id: 'g3-mult2', name: '两位数乘两位数', subj: 'math', grade: 3, prereq: ['g3-mult1'] },
      { id: 'g3-area', name: '面积 · 面积单位与长方形正方形面积', subj: 'math', grade: 3, prereq: ['g3-perim', 'g3-measure'] },
      { id: 'g3-year', name: '年、月、日 · 24 时计时法', subj: 'math', grade: 3, prereq: ['g3-time'] },
      { id: 'g3-dec0', name: '小数的初步认识', subj: 'math', grade: 3, prereq: ['g3-frac0', 'g1-money'] },

      /* ---------- 小学 · 四年级 ---------- */
      { id: 'g4-bignum', name: '大数的认识 · 改写与近似数', subj: 'math', grade: 4, prereq: ['g2-num1w'] },
      { id: 'g4-ha', name: '公顷与平方千米', subj: 'math', grade: 4, prereq: ['g3-area'] },
      { id: 'g4-angle', name: '角的度量 · 量角画角', subj: 'math', grade: 4, prereq: ['g2-angle'] },
      { id: 'g4-mult3', name: '三位数乘两位数', subj: 'math', grade: 4, prereq: ['g3-mult2'] },
      { id: 'g4-trap', name: '平行四边形与梯形', subj: 'math', grade: 4, prereq: ['g1-shape2'] },
      { id: 'g4-div2', name: '除数是两位数的除法', subj: 'math', grade: 4, prereq: ['g3-div1'] },
      { id: 'g4-bar', name: '条形统计图', subj: 'math', grade: 4, prereq: ['g2-data'] },
      { id: 'g4-law', name: '运算定律与简便计算', subj: 'math', grade: 4, prereq: ['g3-add1w', 'g3-mult2', 'g3-div1'] },
      { id: 'g4-tri', name: '三角形的特性 · 内角和 · 分类', subj: 'math', grade: 4, prereq: ['g1-shape2', 'g4-angle'] },
      { id: 'g4-dec', name: '小数的意义性质与加减', subj: 'math', grade: 4, prereq: ['g3-dec0'] },
      { id: 'g4-avg', name: '平均数', subj: 'math', grade: 4, prereq: ['g3-add1w'] },

      /* ---------- 小学 · 五年级 ---------- */
      { id: 'g5-multdec', name: '小数乘法', subj: 'math', grade: 5, prereq: ['g4-dec', 'g4-mult3'] },
      { id: 'g5-divdec', name: '小数除法', subj: 'math', grade: 5, prereq: ['g4-dec', 'g4-div2'] },
      { id: 'g5-eq', name: '简易方程 · 用字母表示数与解方程', subj: 'math', grade: 5, prereq: ['g4-law'] },
      { id: 'g5-area', name: '多边形的面积', subj: 'math', grade: 5, prereq: ['g3-area', 'g4-tri'] },
      { id: 'g5-factor', name: '因数与倍数 · 质数合数', subj: 'math', grade: 5, prereq: ['g3-div1', 'g2-table'] },
      { id: 'g5-solid', name: '长方体正方体 · 表面积与体积', subj: 'math', grade: 5, prereq: ['g3-area', 'g2-gram'] },
      { id: 'g5-frac', name: '分数的意义与性质 · 约分通分', subj: 'math', grade: 5, prereq: ['g3-frac0', 'g5-factor'] },
      { id: 'g5-addfrac', name: '异分母分数加减法', subj: 'math', grade: 5, prereq: ['g5-frac'] },
      { id: 'g5-move3', name: '图形的运动 · 旋转', subj: 'math', grade: 5, prereq: ['g2-move'] },
      { id: 'g5-line', name: '折线统计图', subj: 'math', grade: 5, prereq: ['g4-bar'] },

      /* ---------- 小学 · 六年级 ---------- */
      { id: 'g6-multfrac', name: '分数乘法', subj: 'math', grade: 6, prereq: ['g5-frac', 'g3-mult2'] },
      { id: 'g6-divfrac', name: '分数除法', subj: 'math', grade: 6, prereq: ['g5-frac', 'g5-addfrac'] },
      { id: 'g6-ratio', name: '比的意义与应用', subj: 'math', grade: 6, prereq: ['g6-divfrac', 'g3-times'] },
      { id: 'g6-pct', name: '百分数的意义与应用', subj: 'math', grade: 6, prereq: ['g5-frac', 'g4-dec'] },
      { id: 'g6-circle', name: '圆 · 周长与面积', subj: 'math', grade: 6, prereq: ['g4-angle', 'g3-area'] },
      { id: 'g6-neg', name: '负数的初步认识', subj: 'math', grade: 6, prereq: ['g4-dec'] },
      { id: 'g6-solid3', name: '圆柱与圆锥 · 体积', subj: 'math', grade: 6, prereq: ['g5-solid', 'g6-circle'] },
      { id: 'g6-prop', name: '比例 · 正比例反比例', subj: 'math', grade: 6, prereq: ['g6-ratio'] },
      { id: 'g6-review', name: '小学总复习 · 知识整理', subj: 'math', grade: 6, prereq: ['g6-multfrac', 'g6-divfrac', 'g6-pct', 'g6-circle'] },

      /* ---------- 小学综合锚点（诊断用；先修指向小学细节点，连成一张图） ---------- */
      { id: 'elem-num', name: '数的意义与数位', subj: 'math', grade: 6, prereq: ['g1-count', 'g1-num100'] },
      { id: 'elem-ops', name: '四则运算与运算顺序', subj: 'math', grade: 6, prereq: ['g1-add10', 'g2-table', 'g2-div0', 'g3-div1', 'g4-law'] },
      { id: 'elem-frac', name: '分数的意义与运算', subj: 'math', grade: 6, prereq: ['elem-ops', 'g3-frac0', 'g5-frac'] },
      { id: 'elem-lcm', name: '最小公倍数与最大公因数', subj: 'math', grade: 6, prereq: ['elem-ops', 'g5-factor'] },
      { id: 'elem-dec', name: '小数的意义与运算', subj: 'math', grade: 6, prereq: ['elem-ops', 'g3-dec0', 'g4-dec'] },
      { id: 'elem-pct', name: '百分数的意义', subj: 'math', grade: 6, prereq: ['elem-frac', 'elem-dec', 'g6-pct'] },
      { id: 'elem-eq', name: '简易方程（用字母表示数）', subj: 'math', grade: 6, prereq: ['elem-ops', 'g5-eq'] },
      { id: 'elem-angle', name: '角的认识与度量', subj: 'math', grade: 6, prereq: ['g2-angle', 'g4-angle'] },
      { id: 'elem-shape', name: '平面与立体图形的认识', subj: 'math', grade: 6, prereq: ['g1-solid', 'g1-shape2', 'g5-solid'] },

      /* ---------- 数学 · 七年级 ---------- */
      { id: 'pos-neg', name: '正数与负数', subj: 'math', grade: 7, prereq: ['elem-num'] },
      { id: 'rational', name: '有理数', subj: 'math', grade: 7, prereq: ['pos-neg'] },
      { id: 'rat-calc', name: '有理数运算', subj: 'math', grade: 7, prereq: ['rational'] },
      { id: 'rat-app', name: '有理数应用', subj: 'math', grade: 7, prereq: ['rat-calc'] },
      { id: 'alg', name: '整式（代数式）', subj: 'math', grade: 7, prereq: ['rat-calc'] },
      { id: 'poly', name: '整式的加减', subj: 'math', grade: 7, prereq: ['alg'] },
      { id: 'linear', name: '一元一次方程', subj: 'math', grade: 7, prereq: ['poly', 'elem-eq'] },
      { id: 'lin-app', name: '一元一次方程应用', subj: 'math', grade: 7, prereq: ['linear'] },
      { id: 'coord', name: '平面直角坐标系', subj: 'math', grade: 7, prereq: ['pos-neg'] },
      { id: 'lines', name: '相交线与平行线', subj: 'math', grade: 7, prereq: ['elem-angle'] },

      /* ---------- 数学 · 八年级 ---------- */
      { id: 'real', name: '实数', subj: 'math', grade: 8, prereq: ['rat-calc'] },
      { id: 'tri', name: '三角形', subj: 'math', grade: 8, prereq: ['elem-shape', 'lines'] },
      { id: 'congr', name: '三角形全等', subj: 'math', grade: 8, prereq: ['tri'] },
      { id: 'iso', name: '等腰三角形', subj: 'math', grade: 8, prereq: ['tri'] },
      { id: 'axis', name: '轴对称', subj: 'math', grade: 8, prereq: ['elem-shape'] },
      { id: 'frac-eq', name: '分式方程', subj: 'math', grade: 8, prereq: ['elem-frac', 'linear'] },

      /* ---------- 数学 · 九年级 ---------- */
      { id: 'quad', name: '一元二次方程', subj: 'math', grade: 9, prereq: ['alg', 'linear'] },
      { id: 'func', name: '函数的初步', subj: 'math', grade: 9, prereq: ['coord', 'alg'] },
      { id: 'circle', name: '圆', subj: 'math', grade: 9, prereq: ['elem-shape', 'elem-angle'] },
      { id: 'proj', name: '视图与投影', subj: 'math', grade: 9, prereq: ['coord'] },

      /* ---------- 语文 ---------- */
      { id: 'zh-vocab', name: '词语与成语积累', subj: 'zh', grade: 7, prereq: [] },
      { id: 'zh-struct', name: '文章结构与顺序', subj: 'zh', grade: 7, prereq: ['zh-vocab'] },
      { id: 'zh-rhet', name: '修辞与表达方式', subj: 'zh', grade: 8, prereq: ['zh-vocab'] },
      { id: 'zh-read', name: '阅读理解答题方法', subj: 'zh', grade: 8, prereq: ['zh-rhet'] },
      { id: 'zh-class-word', name: '文言文实词', subj: 'zh', grade: 8, prereq: ['zh-vocab'] },
      { id: 'zh-class-func', name: '文言文虚词', subj: 'zh', grade: 8, prereq: ['zh-class-word'] },
      { id: 'zh-class-trans', name: '文言句子翻译', subj: 'zh', grade: 8, prereq: ['zh-class-func'] },
      { id: 'zh-class-read', name: '文言短文阅读', subj: 'zh', grade: 9, prereq: ['zh-class-trans'] },
      { id: 'zh-mater', name: '作文选材与立意', subj: 'zh', grade: 8, prereq: ['zh-struct'] },

      /* ---------- 英语 ---------- */
      { id: 'en-sent', name: '基本句型（简单句）', subj: 'en', grade: 7, prereq: [] },
      { id: 'en-word', name: '词性与构词', subj: 'en', grade: 7, prereq: ['en-sent'] },
      { id: 'en-tense1', name: '一般现在 / 现在进行时', subj: 'en', grade: 7, prereq: ['en-sent'] },
      { id: 'en-tense2', name: '一般过去时', subj: 'en', grade: 8, prereq: ['en-tense1'] },
      { id: 'en-tense3', name: '现在完成时', subj: 'en', grade: 8, prereq: ['en-tense2'] },
      { id: 'en-passive', name: '被动语态', subj: 'en', grade: 9, prereq: ['en-tense1', 'en-tense2'] },
      { id: 'en-obj', name: '宾语从句', subj: 'en', grade: 9, prereq: ['en-sent'] },
      { id: 'en-attr', name: '定语从句', subj: 'en', grade: 9, prereq: ['en-obj'] },
      { id: 'en-vocab', name: '中学词汇积累', subj: 'en', grade: 7, prereq: [] },
      { id: 'en-read', name: '阅读与完形', subj: 'en', grade: 8, prereq: ['en-vocab', 'en-tense2'] },

      /* ---------- 生物（初中 7-8 + 高中 10-12；topic-chain 级自整理） ---------- */
      { id: 'bio-7-01', name: '生物与生物圈', subj: 'bio', grade: 7, prereq: [] },
      { id: 'bio-7-02', name: '细胞的结构与功能', subj: 'bio', grade: 7, prereq: ['bio-7-01'] },
      { id: 'bio-7-03', name: '生物体的结构层次', subj: 'bio', grade: 7, prereq: ['bio-7-02'] },
      { id: 'bio-7-04', name: '绿色植物与生物圈', subj: 'bio', grade: 7, prereq: ['bio-7-03'] },
      { id: 'bio-8-01', name: '主要植物类群', subj: 'bio', grade: 8, prereq: ['bio-7-04'] },
      { id: 'bio-8-02', name: '主要动物类群', subj: 'bio', grade: 8, prereq: ['bio-7-03'] },
      { id: 'bio-8-03', name: '生物的多样性与分类', subj: 'bio', grade: 8, prereq: ['bio-8-01', 'bio-8-02'] },
      { id: 'bio-8-04', name: '生物技术初步', subj: 'bio', grade: 8, prereq: ['bio-8-03'] },
      { id: 'bio-8-05', name: '健康生活', subj: 'bio', grade: 8, prereq: [] },
      { id: 'bio-10-01', name: '细胞的分子组成', subj: 'bio', grade: 10, prereq: ['bio-7-02'] },
      { id: 'bio-10-02', name: '细胞的能量代谢', subj: 'bio', grade: 10, prereq: ['bio-10-01', 'bio-7-04'] },
      { id: 'bio-10-03', name: '细胞的生命历程', subj: 'bio', grade: 10, prereq: ['bio-10-01'] },
      { id: 'bio-10-04', name: '遗传的细胞基础', subj: 'bio', grade: 10, prereq: ['bio-10-03'] },
      { id: 'bio-11-01', name: '基因的传递规律', subj: 'bio', grade: 11, prereq: ['bio-10-04'] },
      { id: 'bio-11-02', name: '基因的本质与表达', subj: 'bio', grade: 11, prereq: ['bio-11-01'] },
      { id: 'bio-11-03', name: '生物变异与进化', subj: 'bio', grade: 11, prereq: ['bio-11-02'] },
      { id: 'bio-11-04', name: '内环境与稳态', subj: 'bio', grade: 11, prereq: [] },
      { id: 'bio-11-05', name: '生命活动的调节', subj: 'bio', grade: 11, prereq: ['bio-11-04'] },
      { id: 'bio-12-01', name: '种群及其动态', subj: 'bio', grade: 12, prereq: [] },
      { id: 'bio-12-02', name: '群落及其演替', subj: 'bio', grade: 12, prereq: ['bio-12-01'] },
      { id: 'bio-12-03', name: '生态系统及其稳定性', subj: 'bio', grade: 12, prereq: ['bio-12-02'] },
      { id: 'bio-12-04', name: '人与环境', subj: 'bio', grade: 12, prereq: ['bio-12-03'] },
      { id: 'bio-12-05', name: '基因工程与细胞工程', subj: 'bio', grade: 12, prereq: ['bio-11-02'] },

      /* ---------- 小学科学（1-6；topic-chain 级自整理） ---------- */
      { id: 'sci-1-01', name: '身边的材料', subj: 'sci', grade: 1, prereq: [] },
      { id: 'sci-1-02', name: '身边的植物', subj: 'sci', grade: 1, prereq: [] },
      { id: 'sci-1-03', name: '比较与测量', subj: 'sci', grade: 1, prereq: [] },
      { id: 'sci-2-01', name: '材料的性质与用途', subj: 'sci', grade: 2, prereq: ['sci-1-01'] },
      { id: 'sci-2-02', name: '身边的动物', subj: 'sci', grade: 2, prereq: ['sci-1-02'] },
      { id: 'sci-2-03', name: '天气与气候', subj: 'sci', grade: 2, prereq: [] },
      { id: 'sci-3-01', name: '常见的力', subj: 'sci', grade: 3, prereq: [] },
      { id: 'sci-3-02', name: '水与溶解', subj: 'sci', grade: 3, prereq: ['sci-2-01'] },
      { id: 'sci-3-03', name: '植物的生活', subj: 'sci', grade: 3, prereq: ['sci-1-02'] },
      { id: 'sci-4-01', name: '力和机械', subj: 'sci', grade: 4, prereq: ['sci-3-01'] },
      { id: 'sci-4-02', name: '溶液与分离', subj: 'sci', grade: 4, prereq: ['sci-3-02'] },
      { id: 'sci-4-03', name: '生命周期', subj: 'sci', grade: 4, prereq: ['sci-2-02', 'sci-3-03'] },
      { id: 'sci-5-01', name: '物质的变化', subj: 'sci', grade: 5, prereq: ['sci-4-02'] },
      { id: 'sci-5-02', name: '昼夜与四季', subj: 'sci', grade: 5, prereq: [] },
      { id: 'sci-5-03', name: '工具与技术', subj: 'sci', grade: 5, prereq: ['sci-4-01'] },
      { id: 'sci-6-01', name: '化学变化', subj: 'sci', grade: 6, prereq: ['sci-5-01'] },
      { id: 'sci-6-02', name: '太阳系与宇宙', subj: 'sci', grade: 6, prereq: ['sci-5-02'] },
      { id: 'sci-6-03', name: '技术与工程', subj: 'sci', grade: 6, prereq: ['sci-5-03'] }
    ],
    /* 软先修（[先修, 本点]）：有帮助但不卡脖子的边，图视图画虚线；不列的默认硬先修（实线）。
       宁缺毋错：拿不准硬软的按硬先修处理、不进这个表。 */
    soft: [
      ['g4-law', 'elem-ops'],
      ['g6-multfrac', 'g6-review'],
      ['g6-divfrac', 'g6-review'],
      ['g6-pct', 'g6-review'],
      ['g6-circle', 'g6-review'],
      ['zh-struct', 'zh-mater'],
      ['en-tense2', 'en-read'],
      ['g2-gram', 'g5-solid']
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);