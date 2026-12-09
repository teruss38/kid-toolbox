/* 知识图谱诊断层 —— 把工具里的「知识点 / 技能点」对到 data/kmap.js 的节点。
   ---------------------------------------------------------------
   纯函数、无 DOM；node 里 require 即可单测（先 require data/kmap.js 让 KMAP 就位）。
   映射宁缺毋错：对不上的不映射（返回空串），不硬凑——错锚点比没锚点更误导。
   用法：
     KDIAG.anchorOf(kind)      exam 数学 kind → '图谱：节点名（先修：上游…）' 或 ''
     KDIAG.skillAnchor(skill)  错题本技能点 → 同上（口算弱项全落四则运算节点）
     KDIAG.chainOf(id)         节点上游先修链 [{id, name, depth}]（BFS 去重、深度 ≤ 6）
 */
(function (global) {
  'use strict';

  function nodeMap() {
    var m = {};
    ((global.KMAP && global.KMAP.nodes) || []).forEach(function (n) { m[n.id] = n; });
    return m;
  }

  /* 上游先修链：BFS、去重、深度 ≤ 6（与 graph/ 查看页同口径），按深度排好（近的在前） */
  function chainOf(id) {
    var map = nodeMap(), out = [], seen = {};
    var queue = [{ id: id, depth: 0 }];
    seen[id] = 1;
    while (queue.length) {
      var cur = queue.shift();
      if (cur.depth >= 6) continue;
      var n = map[cur.id];
      if (!n) continue;
      (n.prereq || []).forEach(function (p) {
        if (seen[p]) return;
        seen[p] = 1;
        out.push({ id: p, name: (map[p] && map[p].name) || p, depth: cur.depth + 1 });
        queue.push({ id: p, depth: cur.depth + 1 });
      });
    }
    return out;
  }

  /* exam 数学 kind → 图谱节点。只映名字对得上的（KIND_NAME 与节点名能对上口径），
     数数 / 比大小 / 分类 / 可能性 / 找规律 / 测量 / 数对 / 平移 / 线与角 / 比的认识
     这些在图谱里没有对应节点，一律不映。 */
  var KIND_NODE = {
    /* 数的认识 */
    num100: 'elem-num', num10000: 'elem-num', numBig: 'elem-num',
    /* 四则运算（口算 / 算一算 / 混合 / 链式 / 意义与应用） */
    add10: 'elem-ops', sub10: 'elem-ops', add20: 'elem-ops', sub20: 'elem-ops',
    mixed: 'elem-ops', mix100: 'elem-ops', mix10000: 'elem-ops',
    muldiv: 'elem-ops', muldivTen: 'elem-ops', mulDigit: 'elem-ops',
    divDigit: 'elem-ops', mulBig: 'elem-ops', divBig: 'elem-ops', divRem: 'elem-ops',
    chain10: 'elem-ops', chain20: 'elem-ops', chain100: 'elem-ops', chainMD: 'elem-ops',
    mulMean: 'elem-ops', average: 'elem-ops', letters: 'elem-ops', subst: 'elem-ops',
    mixOp: 'elem-ops', wordprob: 'elem-ops',
    /* 分数 / 小数 / 百分数 */
    frac: 'elem-frac', fracCalc: 'elem-frac',
    decSense: 'elem-dec', decCalc: 'elem-dec', decMul: 'elem-dec',
    percent: 'elem-pct',
    /* 倍数与因数 */
    factors: 'elem-lcm',
    /* 角 */
    angle: 'elem-angle',
    /* 图形（三角形 / 周长 / 面积 / 圆都落在平面与立体图形的认识） */
    shapes: 'elem-shape', shapes2d: 'elem-shape', triangle: 'elem-shape',
    perim: 'elem-shape', area: 'elem-shape', polyArea: 'elem-shape', circle: 'elem-shape'
  };

  /* 错题本技能点 → 图谱节点：口算弱项（进位 / 退位 / 口诀 / 余数 / 连算）
     全落在「四则运算与运算顺序」一个节点上——图谱小学锚点就这个粒度，不细分。 */
  var SKILL_NODE = {
    '加进位': 'elem-ops', '加不进位': 'elem-ops',
    '减退位': 'elem-ops', '减不退位': 'elem-ops',
    '乘法口诀': 'elem-ops', '多位数乘': 'elem-ops',
    '除法有余': 'elem-ops', '除法无余': 'elem-ops', '连算': 'elem-ops'
  };

  function anchorOfNode(id) {
    var n = nodeMap()[id];
    if (!n) return '';
    var chain = chainOf(id).map(function (c) { return c.name; });
    if (!chain.length) return '图谱：' + n.name;
    /* 先修链可能很长（小学细链接进来后），锚点只列最近 3 项 + 「等 N 项」，
       全链去 graph/ 查看页看；诊断提示要短才读得下去 */
    var head = chain.slice(0, 3).join('、');
    var tail = chain.length > 3 ? ' 等 ' + chain.length + ' 项' : '';
    return '图谱：' + n.name + '（先修：' + head + tail + '）';
  }

  function nodeOf(kind) { return KIND_NODE[kind] || ''; }
  function nodeOfSkill(skill) { return SKILL_NODE[skill] || ''; }
  function anchorOf(kind) { return anchorOfNode(nodeOf(kind)); }
  function skillAnchor(skill) { return anchorOfNode(nodeOfSkill(skill)); }

  global.KDIAG = {
    chainOf: chainOf,
    nodeOf: nodeOf,
    nodeOfSkill: nodeOfSkill,
    anchorOf: anchorOf,
    skillAnchor: skillAnchor,
    anchorOfNode: anchorOfNode,
    KIND_NODE: KIND_NODE,
    SKILL_NODE: SKILL_NODE
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* node 里跑测试用 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = (typeof window !== 'undefined' ? window : globalThis).KDIAG;
}