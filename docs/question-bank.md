# 题库格式（v1，最终版）

这个文件定义「小朋友工具箱 · 我的题库」的 JSON 交换格式。目标：

- 纯静态、无后端：题库就是一个 JSON 文件，家长之间可以靠文件分享
- 一个文件就是一个题库包，可以只有一个单元，也可以是一整册
- 只存本机：导入后写进浏览器 `localStorage['kt.bank.v1']`，不上传、不联网
- 出题复用测试卷现有生成器：英语按 `words`、语文按 `chars`、数学按 `kinds`

配套页面：`bank/index.html`（导入 / 导出 / 删除 / 下载示例）。测试卷在 `exam/`，会自动读取本机题库。

## 一、题库包

```json
{
  "format": "kid-toolbox-bank",
  "version": 1,
  "name": "我的 Unit 2 补充词",
  "subject": "en",
  "grade": "一年级",
  "source": "manual",
  "kind": "words",
  "units": [
    { "name": "Unit 2 补充", "words": [{ "w": "dog", "zh": "狗", "ipa": "dɒɡ" }] }
  ]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `format` | 是 | 固定 `kid-toolbox-bank` |
| `version` | 是 | 固定数字 `1` |
| `name` | 是 | 题库名称，会显示在列表和教材下拉里 |
| `subject` | 是 | `en` / `zh` / `math` |
| `grade` | 否 | 年级，例如 `一年级`；空字符串等同于没填 |
| `source` | 是 | `manual`（人工整理）/ `ai`（AI 生成，必须审核）/ `import`（外部导入） |
| `kind` | 是 | v1 只支持 `words`：英语词表、语文生字、数学单元都放在这个模式下 |
| `units` | 是 | 单元数组，至少一个 |

不认识的字段会被忽略，方便以后加字段；但上面这些必填字段缺一个就整包拒绝。

## 二、`units` 按学科写

### 英语 `subject: "en"`

```json
{
  "name": "Unit 2 补充",
  "words": [
    { "w": "dog", "zh": "狗", "ipa": "dɒɡ" },
    { "w": "pencil case", "zh": "铅笔盒" }
  ]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | 是 | 单元名称，显示在「单元」下拉里 |
| `words` | 是 | 非空数组 |
| `words[].w` | 是 | 英文单词或词组，不能为空 |
| `words[].zh` | 否 | 中文意思。**英语卷按中文出题**，没有 `zh` 的词出卷时会被跳过 |
| `words[].ipa` | 否 | 音标，只用于展示/参考，不影响出题 |

### 语文 `subject: "zh"`

```json
{
  "name": "第一单元 · 识字",
  "chars": [
    { "c": "狗", "py": "gǒu", "words": ["小狗", "狗年"] },
    { "c": "猫", "py": "māo" }
  ]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | 是 | 单元名称 |
| `chars` | 是 | 非空数组 |
| `chars[].c` | 是 | **单个汉字**（`\u4e00`–`\u9fa5`），不能是词语或字母 |
| `chars[].py` | 否 | 拼音。没写时出卷会查内置 `data/pinyin.js`，仍查不到就跳过这个字 |
| `chars[].words` | 否 | 组词数组；每项必须是非空文字 |

### 数学 `subject: "math"`

```json
{
  "name": "5 以内加减",
  "kinds": ["add5", "sub5"]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | 是 | 单元名称 |
| `kinds` | 是 | 非空数组，重复项会自动去掉 |

`kinds` 取值（和 `data/textbook-math.js`、`exam/app.js` 的 `KIND_NAME` 同一套，共 56 个）：

| 值 | 含义 | 值 | 含义 |
|---|---|---|---|
| `count` | 数数 | `compare` | 比大小 |
| `order` | 第几 / 顺序 | `num100` | 100 以内数的认识 |
| `num10000` | 万以内数的认识 | `numBig` | 更大的数（亿以内） |
| `add5` | 5 以内加法 | `sub5` | 5 以内减法 |
| `add10` | 10 以内加法 | `sub10` | 10 以内减法 |
| `add20` | 20 以内加法 | `sub20` | 20 以内退位减 |
| `mix100` | 100 以内加减 | `mix10000` | 万以内加减 |
| `muldiv` | 表内乘除 | `muldivTen` | 整十整百数乘除一位数 |
| `mulDigit` | 两三位数乘一位数 | `divDigit` | 一位数除法（含连除） |
| `mulBig` | 三位数乘两位数 | `divBig` | 除数是两位数 |
| `divRem` | 有余数的除法 | `decCalc` | 小数加减法 |
| `decMul` | 小数乘法 | `decSense` | 小数的认识 |
| `frac` | 分数的认识 | `fracCalc` | 分数乘除法 |
| `chain10` | 10 以内连加连减 | `chain20` | 20 以内连加连减 |
| `chain100` | 100 以内连加连减 | `chainMD` | 连乘连除 |
| `mixed` | 加减综合 | `mixOp` | 四则混合运算 |
| `shapes` | 立体图形 | `shapes2d` | 平面图形 |
| `classify` | 分类 | `motion` | 平移·对称·旋转 |
| `angle` | 角的认识 | `line` | 线与角 |
| `triangle` | 三角形 | `perim` | 周长 |
| `area` | 面积 | `polyArea` | 多边形的面积 |
| `circle` | 圆 | `ratio` | 比的认识 |
| `percent` | 百分数 | `measure` | 长度测量与换算 |
| `mass` | 质量单位与换算 | `mulMean` | 乘法意义 |
| `pattern` | 找规律 | `average` | 平均数 |
| `letters` | 用字母表示数与运算律 | `subst` | 等量代换 |
| `coord` | 数对与位置 | `factors` | 倍数与因数 |
| `chance` | 可能性 | `wordprob` | 解决问题（数量关系） |

## 三、校验规则

导入时先整包解析、再整包校验；**任何一处不合格，整包拒绝，不写半截数据**。`bank/` 页面会提示具体是第几个单元、第几条、哪个字段。

1. 文件必须是合法 JSON，最外层必须是对象。
2. `format` 必须等于 `kid-toolbox-bank`。
3. `version` 必须是数字 `1`（字符串 `"1"` 也算错）。
4. `name` 必须是非空文字。
5. `subject` 必须是 `en` / `zh` / `math`。
6. `source` 必须是 `manual` / `ai` / `import`。
7. `kind` 必须是 `words`。
8. `units` 必须是非空数组，每个单元必须是对象且有非空 `name`。
9. 英语：每个单元 `words` 必须是非空数组；每条必须有非空 `w`；`zh`、`ipa` 如果出现必须是文字。
10. 语文：每个单元 `chars` 必须是非空数组；每条 `c` 必须是单个汉字；`py` 如果出现必须是文字；`words` 如果出现必须是文字数组。
11. 数学：每个单元 `kinds` 必须是非空数组；每一项必须是上表里的合法值。
12. 导入后如果同一学科已有同名题库，新题库名称自动加「（2）」「（3）」，不会覆盖旧题库。

错误提示示例：

```text
导入失败：第 1 个单元第 2 个词条缺少 w（英文单词）。
导入失败：第 1 个单元第 3 个字的 c 必须是单个汉字（现在是 “ab”）。
导入失败：第 2 个单元的 kinds 第 2 项不是合法题型：“add3”；可选值见上面的 kinds 表（共 56 个）。
导入失败：version 字段必须是 1（现在是 “1”）。
导入失败：第 2 个题库：units 字段必须是非空数组（至少一个单元）。
```

## 四、导出全部：题库集合包

「导出单个」还是一个标准题库包。点「导出全部」会生成一个集合包，方便一次备份多本：

```json
{
  "format": "kid-toolbox-bank-bundle",
  "version": 1,
  "packs": [
    {
      "format": "kid-toolbox-bank",
      "version": 1,
      "name": "英语补充",
      "subject": "en",
      "source": "manual",
      "kind": "words",
      "units": [{ "name": "Unit 2", "words": [{ "w": "dog", "zh": "狗" }] }]
    }
  ]
}
```

`bank/` 的导入同时接受「单个题库包」和「题库集合包」。集合包里任何一本不合格，整包拒绝，并提示是第几本。

## 五、本机存储

`bank/` 把题库存在 `localStorage['kt.bank.v1']`，结构如下（只是便于排查，不需要手改）：

```json
{
  "version": 1,
  "packs": [
    {
      "format": "kid-toolbox-bank",
      "version": 1,
      "name": "我的 Unit 2 补充词",
      "subject": "en",
      "grade": "一年级",
      "source": "manual",
      "kind": "words",
      "units": [{ "name": "Unit 2 补充", "words": [{ "w": "dog", "zh": "狗" }] }],
      "id": "kb-mx8ilnk0",
      "importedAt": "2026-12-04T05:13:06.000Z"
    }
  ]
}
```

`id` 和 `importedAt` 只在本机使用，**导出时不会写进题库包**；再次导入会重新生成本机编号和时间。

## 六、测试卷怎么用

- `exam/` 读取 `kt.bank.v1`；当前学科下有自定义题库时，「教材」下拉最后会多出：
  - 一本：`我的题库`
  - 多本：`我的题库 · 题库名称`
- 选中后，「单元」下拉列出该题库的 `units`（不套「Unit N」，直接用单元自己的 `name`）。
- 出题复用现有生成器：
  - 英语：`words` → 看中文写英文 / 补全单词 / 字母排序 / 英汉配对 / 听写
  - 语文：`chars` → 看拼音写汉字 / 选正确读音 / 组词 / 连线 / 听写
  - 数学：`kinds` → 按现有 `exam/app.js` 的题型规则出卷
- 单元 / 期中 / 期末、三档题量、seed、答案页的行为和正式教材一致。
- 题库被删除、`kt.bank.v1` 损坏、或题库里没有可用条目时，测试卷**静默回退到正式教材**，不报错、不崩。

## 七、示例与路线

`bank/` 页面的「下载示例题库」会生成一个 5 个英语词的小包（`kid-toolbox-bank-sample.json`），可以直接照着改：

```json
{
  "format": "kid-toolbox-bank",
  "version": 1,
  "name": "示例 · 我的 Unit 2 补充词",
  "subject": "en",
  "grade": "一年级",
  "source": "manual",
  "kind": "words",
  "units": [
    {
      "name": "Unit 2 补充",
      "words": [
        { "w": "dog", "zh": "狗", "ipa": "dɒɡ" },
        { "w": "cat", "zh": "猫", "ipa": "kæt" },
        { "w": "bird", "zh": "鸟", "ipa": "bɜːd" },
        { "w": "fish", "zh": "鱼", "ipa": "fɪʃ" },
        { "w": "rabbit", "zh": "兔子", "ipa": "ˈræbɪt" }
      ]
    }
  ]
}
```

以后的路线：

| 步骤 | 内容 |
|---|---|
| 1 | 支持更多 `kind`：选择题 / 连线题等独立题型包 |
| 2 | 支持「导出当前卷」：把这次出的题导出成同格式 JSON，方便分享/审核 |
| 3 | 离线 AI 生成脚本（`tools/gen-questions.py`）：调 LLM 产出 JSON，人工审核后导入 |
