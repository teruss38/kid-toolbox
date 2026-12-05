/* 语文「加一笔变新字」题库
   ------------------------------------------------------------------
   每条：from 原字 + add 添的那一笔 → to 新字；word 是用 to 组的二字词。
   收题原则：
     1. from → to 的笔画数必须正好多 1，原有笔画不改；
     2. word 必须真实、一年级孩子能懂，且一定含 to；
     3. 同一个 to 只收一次；题面「from + add → ( )」可能不止一个答案，
        答案页给一种，孩子写出别的成立的 new 字也算对；
     4. 下面这些常见说法经核对「笔画数相同 / 不是加一笔」，没有收：
        土→士、未→末、末→未、田→由/甲/申、儿→几、八→入、
        工→土、天→夫、见→贝。
   共 49 组。有出入以字典笔画为准。
*/
window.ZH_PLUS_STROKE = [
  { from: '一', add: '丨', to: '十', word: '十个' },
  { from: '二', add: '丨', to: '工', word: '工人' },
  { from: '十', add: '一', to: '土', word: '土地' },
  { from: '十', add: '一', to: '干', word: '干净' },
  { from: '十', add: '丿', to: '千', word: '一千' },

  { from: '口', add: '一', to: '日', word: '日月' },
  { from: '口', add: '丨', to: '中', word: '中午' },

  { from: '日', add: '一', to: '目', word: '耳目' },
  { from: '日', add: '一', to: '旦', word: '元旦' },
  { from: '日', add: '丿', to: '白', word: '白云' },
  { from: '日', add: '丨', to: '田', word: '田地' },
  { from: '日', add: '丨', to: '甲', word: '指甲' },
  { from: '日', add: '丨', to: '由', word: '自由' },
  { from: '日', add: '丨', to: '旧', word: '旧书' },
  { from: '日', add: '乚', to: '电', word: '电话' },

  { from: '目', add: '丿', to: '自', word: '自己' },
  { from: '白', add: '一', to: '百', word: '一百' },
  { from: '月', add: '丨', to: '用', word: '有用' },

  { from: '木', add: '一', to: '本', word: '本子' },
  { from: '木', add: '丶', to: '术', word: '美术' },
  { from: '木', add: '一', to: '末', word: '周末' },
  { from: '木', add: '一', to: '未', word: '未来' },
  { from: '木', add: '丿', to: '禾', word: '禾苗' },

  { from: '大', add: '一', to: '天', word: '天空' },
  { from: '大', add: '丶', to: '太', word: '太阳' },
  { from: '大', add: '丶', to: '犬', word: '警犬' },
  { from: '大', add: '一', to: '夫', word: '大夫' },

  { from: '王', add: '丶', to: '玉', word: '玉米' },
  { from: '王', add: '丶', to: '主', word: '主人' },
  { from: '土', add: '一', to: '王', word: '王子' },

  { from: '了', add: '一', to: '子', word: '儿子' },
  { from: '人', add: '一', to: '大', word: '大人' },
  { from: '人', add: '丨', to: '个', word: '一个' },

  { from: '小', add: '丿', to: '少', word: '多少' },
  { from: '上', add: '丨', to: '止', word: '停止' },
  { from: '止', add: '一', to: '正', word: '立正' },
  { from: '下', add: '丿', to: '不', word: '不是' },

  { from: '牛', add: '一', to: '生', word: '学生' },
  { from: '半', add: '一', to: '羊', word: '山羊' },
  { from: '云', add: '丨', to: '去', word: '出去' },
  { from: '去', add: '丿', to: '丢', word: '丢了' },

  { from: '九', add: '丶', to: '丸', word: '丸子' },
  { from: '乌', add: '丶', to: '鸟', word: '小鸟' },
  { from: '尸', add: '丶', to: '尺', word: '尺子' },
  { from: '火', add: '一', to: '灭', word: '灭火' },
  { from: '万', add: '丶', to: '方', word: '方向' },
  { from: '夫', add: '丿', to: '失', word: '失去' },
  { from: '又', add: '丶', to: '叉', word: '叉子' },
  { from: '米', add: '一', to: '来', word: '来了' }
];
