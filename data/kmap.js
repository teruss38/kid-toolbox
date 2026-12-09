/* 知识图谱（先修地图）—— 手工整理，不引外部数据集。
   节点：{ id, name, subj: math|zh|en, grade: 6=小学 / 7 / 8 / 9, prereq: [id,…] }
   语义：prereq 里的节点是学本节点前该先练熟的「先修」；空数组 = 根节点。
   小学锚点（grade 6 及以下的 elem-*）让中学链有根；中学节点按课本常见顺序挂边。
   用途：graph/ 查看页（自查自学计划）；cuoti / exam 经 assets/kmap-diag.js 接它做诊断
   （kind / 技能点 → 节点 → 先修链提示；review 词表是自由文本，映射不了节点，不接）。
   边宁缺毋错：拿不准的先修不写，错边比没边更误导。 */
(function (global) {
  'use strict';

  global.KMAP = {
    nodes: [
      /* ---------- 小学锚点 ---------- */
      { id: 'elem-num', name: '数的意义与数位', subj: 'math', grade: 6, prereq: [] },
      { id: 'elem-ops', name: '四则运算与运算顺序', subj: 'math', grade: 6, prereq: [] },
      { id: 'elem-frac', name: '分数的意义与运算', subj: 'math', grade: 6, prereq: ['elem-ops'] },
      { id: 'elem-lcm', name: '最小公倍数与最大公因数', subj: 'math', grade: 6, prereq: ['elem-ops'] },
      { id: 'elem-dec', name: '小数的意义与运算', subj: 'math', grade: 6, prereq: ['elem-ops'] },
      { id: 'elem-pct', name: '百分数的意义', subj: 'math', grade: 6, prereq: ['elem-frac', 'elem-dec'] },
      { id: 'elem-eq', name: '简易方程（用字母表示数）', subj: 'math', grade: 6, prereq: ['elem-ops'] },
      { id: 'elem-angle', name: '角的认识与度量', subj: 'math', grade: 6, prereq: [] },
      { id: 'elem-shape', name: '平面与立体图形的认识', subj: 'math', grade: 6, prereq: [] },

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
      { id: 'en-read', name: '阅读与完形', subj: 'en', grade: 8, prereq: ['en-vocab', 'en-tense2'] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);