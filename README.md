# 岁页 YEARPAGE · 2026 年度类型报告

> 五条刻度，量出你的 2026。
>
> 24 / 40 / 60 句具体行为陈述 → 7 级同意刻度 → 五个连续维度 + 15 个子面向 → 带 `-A / -T` 后缀的类型代号 → 类型概览、五维分值条、子面向明细、每维作答证据、优势、盲区、2027 建议与目标 → 2160 × 2700 海报 + Word 报告。

参考 16Personalities 五维框架的**自评量表**（非官方，非 NERIS®）；只学结构与问法，全部文案为本项目原创重写。

---

## 0. 项目记忆（PROJECT MEMORY）

> 给下一位接手的人：这一节记录项目从哪来、为什么长成现在这样、怎么跑、怎么测、怎么部署、踩过哪些坑。后面第 1–10 节是当前版本的规格说明。

### 0.1 一句话定位
一个**纯静态、零后端、零第三方运行时依赖**的中英双语年度类型报告网页：用户用 7 级同意刻度回答 24 / 40 / 60 句具体行为陈述，系统按五维 + 15 子面向的确定性规则算出带 `-A / -T` 后缀的 32 种类型代号，生成分节报告、2160 × 2700 印刷感海报、可编辑的 2027 目标、`.docx` 报告与可复现的分享链接。

- 线上地址：`https://2026-report.traesite.cn`（站点 ID `37rx3jg6pe6fo9v3qvr`，StaticWeb）
- 当前部署：`dep_6b2f3479efb1a8170cb615bc`（静态资源 1,024,988 字节 ≈ 1001 KB）
- 代码全部在 `public/`，直接托管这一层即可运行。

### 0.2 迭代时间线
| 轮次 | 用户诉求 | 关键改动与决策 |
|---|---|---|
| 第一轮 | 2026 年度报告网页：问卷 → 海报可下载，中英双语，微信登录 + 游客，海报随机形容词 + 2027 寄语 + 头像，PNG 下载（iOS / 微信长按），纯前端优先并部署 | 做出完整 SPA + Canvas 海报 + 微信网页授权（当时有 `server.mjs` 服务端）+ 游客模式；确立低饱和纸色 + 单强调色的印刷语言。 |
| 第二轮 | 三档题量（5–6 / 10 / 16–18），参考 B 站 / 网易云 / 支付宝 / Spotify 年度报告叙事；2027 目标（2–3 个含期限/衡量）进海报与导出；零依赖导出 `.docx`；公众号接入指南 | 引入章节过场、年度账单卡、目标推荐与手打目标；用 stored ZIP + 手写 WordprocessingML 实现零依赖 `.docx`；归档 `微信接入指南.md`。 |
| 第三轮 | 彻底取消微信接入并静态化；扩题到 8 / 14 / 22；UI 与海报质感升级（自托管中文衬线/无衬线、印刷语言、2160×2700、字体加载、真印刷纹理）；答案与心情由系统按行为选择自动推导并给依据；2027 目标系统推荐 6 选 2–3 | 删除 `server.mjs` / `package.json` / `build.sh` / `run.sh` / `.env.example` 与全部 OAuth 路由，改 StaticWeb；自托管 Fraunces + Instrument Sans + Noto Serif/Sans SC 子集；新增规则引擎（当时 4 维、8 archetype、8 情绪）；分享 v3；改域名前缀 `2026-report`。 |
| 第四轮 | 用户反馈「太主观了」，要求更像 MBTI：四维行为倾向模型（E/I、S/N、T/F、J/P）、每题挂维度与权重、结果页四维条 + 代号 + 解读 + 强项/盲点 + 证据列表、海报代号最显眼、16 型双语库、一致性校验与摇摆表述 | 引入连续分值（0–100 = 右极百分比）与 `tanh` 压缩；对每题每维做**选项均值中心化**消除选项数量偏置；16 型完整双语库（名称/判词/形容词/解读/优势/盲点/建议/关键词/情绪/目标加成）；每维证据引用所选选项与权重；摇摆带 43–57。 |
| 第五轮（当前） | 参考 `16personalities.com/profiles/entj-t/m/86dasjkse` 学结构与问法后重做：陈述句 + 7 级同意刻度（中立居中、一屏一题、左右键/点击、进度条）、五维 + 子面向、`-A / -T` 后缀、概览/五维条/子面向/优势/盲区/建议的分层报告、题量约 24 / 40 / 60、保留稳定性/摇摆/类型驱动与海报要求 | 全部 60 句陈述原创重写（每维 12 句，3 子面向 × 4 句，2 正 2 反键控）；改为 Likert 连续作答与连续进度条；新增 Identity 维与 A/T 身份层；32 种代号；结果页重排为分卡 + 折叠证据；海报五维条 + 含后缀代号；分享 v4；`.docx` 9 节；字体子集重生成。 |

### 0.3 关键设计决策（为什么这么做）
1. **结论必须确定，随机只做版式**：分值、落点、代号、子面向、情绪、关键词、形容词、建议、目标只由答案与题量决定；种子只影响海报版式/配色/编号。这样同一份答案重复生成永远得到同一个类型，分享链接也能 100% 复现。
2. **连续分而不是二选一**：`score = round(50 + 50·tanh(mean / 2.6))`，`mean` 是某维已答题的有符号均值（`-3..3`，反向题取负）。`+1 → 68%`、`+2 → 82%`、`+3 → 91%`，与题量无关，短档不会因为题少而失真。
3. **摇摆不硬判**：`|score - 50| <= 7` 记 `swing`（43–57），界面标牌、说明、判词都用「摇摆」措辞；代号按略偏一侧计入，同时在结果页列出摇摆维度。`>= 20` 记「明显」，其余「偏向」。
4. **子面向是解释层**：每维 3 个子面向；`pushes = 子面向与维度落点同侧 && 子面向强度 > 7`，按强度排序汇总成「推向 X 的子面向：…」；子面向明细同时展示全部 3 条，不隐藏反向项。
5. **类型 + 身份 + 强度共同决定内容**：16 型库提供名称/判词/解读/3 形容词/3 优势/3 盲点/3 建议/2 关键词/2 情绪偏好/目标加成；A/T 身份层提供判词、解读、1 形容词、1 优势、1 盲点、1 建议、1 关键词。形容词 = 身份 1 + 类型 2；优势/盲点/建议 = 类型 3 + 身份 1。情绪按类型偏好 + 前四维平均清晰度选，再按 Identity 字母与强度映射到更紧/更松的对应情绪（无随机）。
6. **海报随机但受气质约束**：NT → editorial/night/riso + mist/slate/ivory；NF → editorial/ticket/riso + oat/blush/ivory；SJ → editorial/ticket + oat/ivory/mist；SP → riso/ticket/night + blush/slate/oat；`night` 版式固定墨黑纸。这样「随机」不会跑出和类型气质冲突的视觉。
7. **纯静态**：第三轮起彻底移除服务端与微信 OAuth；没有账号、没有 Cookie、没有上传；答案与照片只存 `localStorage["yearpage.v1"]`。旧分享 v1–v3 不解析，旧本地字符串答案在读取时清洗忽略。
8. **零依赖 `.docx`**：stored（无压缩）ZIP + 手写 WordprocessingML，浏览器本地生成；微信内置浏览器不支持直接下载 `.docx`，因此弹窗给出「在浏览器打开」与「复制纯文字版」。
9. **中文子集字体**：用 fontTools 按站内最终文案（`public/*.js` + `index.html` + `styles.css`）收集字符集后重新子集化三套中文字体；改文案后必须重跑子集，否则新字会回退系统字体。

### 0.4 代码地图与数据契约
| 文件 | 职责 | 关键函数 / 导出 |
|---|---|---|
| `public/data.js` | 内容模型：7 级刻度、60 句陈述、五维 + 15 子面向、三档题量、6 套配色、4 版式、全部中英 UI 文案 | `YP_DATA = { tiers, tierQuestions, questions, dimensions, scale, palettes, styles, ui }` |
| `public/rules.js` | 五维计分、子面向、证据、类型库、身份层、情绪、关键词、目标、判词 | `YP_RULES = { derive, recommendGoals, computeDims, goalInfo, findQ, scaleLabel, TYPE_LIBRARY, TEMPERAMENTS, IDENTITY_LAYER, DIM_KEYS }` |
| `public/poster.js` | Canvas 印刷海报（逻辑 1080×1350 → 输出 2160×2700），4 版式 × 气质约束 | `YP_POSTER = { buildSpec, render, sampleState, avatarIds, ... }` |
| `public/docx.js` | 零依赖 `.docx`（9 节）+ 纯文字版 | `YP_DOCX = { build, plainText, filename }` |
| `public/app.js` | 状态机（cover / identity / tier / quiz / goals / generating / result / shared）、Likert 交互与键盘、结果页、分享 v4、PNG/Word 导出、保存弹窗、上传照片 | — |
| `public/styles.css` | 设计 token（纸色、墨色、强调色、发丝线）、Likert 刻度、五维报告、移动端适配 | — |
| `public/index.html` | 单页外壳、meta、字体预加载、脚本顺序 `data → rules → poster → docx → app` | — |
| `public/fonts/` | 自托管字体：Fraunces（正/斜）、Instrument Sans（正/斜）、Noto Serif SC 600、Noto Sans SC 400/500（中文子集 woff2） | — |
| `微信接入指南.md` | 历史归档：说明微信 OAuth 已在第三轮整体移除，不要按旧文档重接 | — |

**题目数据形状**（`questions` 60 条，`q1..q60`）：
```js
{ id:'q1', dim:'mind', seq:1, facet:'social', key:'right', text:{ zh:'…', en:'…' } }
// dim ∈ mind/energy/nature/tactics/identity；seq 1..12 为该维内序号
// 每维 12 句：子面向模式 [0,1,1,2,2,0,0,1,1,2,2,0]；奇数 seq 同意→右极(key='right')，偶数 seq 同意→左极(key='left')
```
**三档抽取**：`light` = 每维 `seq<=5`（Identity 为 `<=4`）→ 24 题；`normal` = 每维 `seq<=8` → 40 题；`deep` = 全部 60 题。题池按「轮次 × 五维」交错排列，避免同维连出。

**`derive(state)` 输出（结果页/海报/docx 共用）**：
```js
{
  lang, seed, seedCode, tier,
  code:'INFP-A', code4:'INFP', typeName, typeNameZh, typeNameEn,
  identityLetter, identityName, identityDesc, identityVerdict, identityAdj,
  temperament, temperamentName, temperamentDesc,
  type:{ code, code4, name, nameZh, nameEn, temperament, temperamentName, temperamentDesc,
         identityName, identityDesc, identityVerdict, verdict, desc,
         adjectives[3], strengths[4], blindspots[4], advice[4], keywords[3],
         allowedStyles[], allowedPalettes[] },
  dims[5]: { key, left, right, leftName, rightName, dimName, leftLabel, rightLabel,
             score, leftPct, rightPct, letter, swing, intensity, strength, n,
             facets[3]: { key, name, leftName, rightName, score, leftPct, rightPct, letter,
                          swing, strength, intensity, n, pushes },
             pushers[], pusherLine },
  dimsByKey, dimEvidence:{ mind:[{ qid, qno, statement, answer, answerLabel, signed, dir,
                                  facetKey, facetName, dirLabel }], … },
  swingKeys[], swingNote, adjective, adjectives[3],
  emotion:{ id, name, nameZh, nameEn, desc }, keywords[3],
  typeVerdict, identityVerdict, verdict,
  goalsRecommended[6]: { id, text, due, why, whyType, selected },
  goals[2..3]: { id, text, due }
}
```
**本地存储** `localStorage["yearpage.v1"]`：`{ lang, name, avatar, tier, tierChosen, answers:{ qid: -3..3 }, goalIds[], seed, screen, qIndex, … }`；上传照片以 512×512 JPEG dataURL 存在 `avatar`，只存本机。
**分享链接** `?r=<base64url>`，payload v4：`{ v:4, l:lang, n:name, a:answers, p:presetId, s:seed, t:tier, g:goalIds }`；不含上传照片。
**海报规格**：`buildSpec` 先 `R.derive`，再按类型 `allowedStyles` / `allowedPalettes` 用种子抽版式与配色；`render(canvas, spec)` 输出 2160×2700；`sampleState(lang)` 是封面示例（目标 INFP-A，60 题 ±1）。

### 0.5 本地开发、测试与常见坑
```bash
# 本地预览（必须后台运行，避免随 shell 退出被杀）
cd public && python3 -m http.server 8123 --bind 127.0.0.1
```
- **无头验收环境**：Playwright（`playwright-core`）+ Chrome `/opt/google/chrome/google-chrome`（不是 `/usr/local/bin`）；移动端用 390×844 视口 + iPhone UA。验收脚本思路：`flow` 覆盖三档 × 中英 × 桌面/移动，检查 5 维/15 子面向/5 证据折叠/无 NaN/海报 2160×2700/换海报不改代号与分值/分享复现/PNG 与 docx 下载/改目标；`posters` 遍历 32 代号 × 中英全量渲染；`live` 对线上跑一遍并检查字体与静态资源。
- **字体子集重生成**（改任何中文文案后必做）：
```bash
# 1) 收集 public/*.js + index.html + styles.css 的全部字符 + ASCII + 常用符号 → /tmp/charset.txt
# 2) 源字体（Noto CJK SubsetOTF SC）：NotoSerifSC-SemiBold.otf / NotoSansSC-Regular.otf / NotoSansSC-Medium.otf
PYTHONPATH=/tmp/ft python3 -m fontTools.subset <src.otf> --text-file=/tmp/charset.txt \
  --flavor=woff2 --layout-features='*' --output-file=public/fonts/<name>.woff2 --no-hinting --desubroutinize
```
- **`.docx` 验收**：`unzip -l` 看结构；`soffice --headless --convert-to pdf` 转 PDF；`pdftotext` 检查 01–09 节与无 NaN。
- **踩过的坑**：
  - 四维初版类型分布严重偏斜（INFP 27%、ESTP 0.3%），原因是每题各维权重选项均值非零 → 对每题每维做选项均值中心化后 16 型全覆盖；第五轮改 Likert 后每子面向严格 2 正 2 反，天然对称。
  - 旧版随机种子参与内容选择导致「同答案不同结论」→ 把随机彻底赶到版式/配色/编号层。
  - 第三轮删服务端后忘记改部署类型会 404 → 必须 `--type static-web` 上传 `public/`；部署前先 `sites resolve --url` / `sites get` / `deployments list` 确认无进行中的部署。
  - 微信 / iOS 不能直接下载 PNG 或 `.docx` → 保留长按保存弹窗与「在浏览器打开 / 复制纯文字版」。
  - 参考站 `16personalities.com` 的 profile 页与测试页对自动化有 Cloudflare 人机验证；可通过公开文章页与测试页首屏了解结构与问法，但不要声称官方或复制文案。
  - 旧分享 v3 与旧本地答案不兼容：分享版本号升到 v4，`sanitizeAnswers` 只收 `-3..3` 数字。

### 0.6 部署手册
- 工具：`/data/user/plugins/trae-remote-official/deployment/0.0.59/skills/deployment/scripts/trae-deploy`
- 站点：`37rx3jg6pe6fo9v3qvr`（StaticWeb，`https://2026-report.traesite.cn`；旧地址 `https://37rx3jg6pe6fo9v3qvr.traesite.cn` 首页 404）
- 步骤：
  1. `sh "$CLI" sites resolve --url https://2026-report.traesite.cn`、`deployments list --site-id 37rx3jg6pe6fo9v3qvr` 确认状态；
  2. `DIR=$(mktemp -d /tmp/trae-deploy.XXXXXX)`，`mkdir -p "$DIR/public"`，`cp -R public/. "$DIR/public/"`，`printf '{}' > "$DIR/execution-config.json"`；
  3. `deployments create --site-id 37rx3jg6pe6fo9v3qvr --type static-web --source-dir "$DIR" --execution-config "$DIR/execution-config.json" --app-tags 123,201,256,267,301 --title … --description …`；
  4. 轮询 `deployments get --deployment-id …` 到 `success`；
  5. 所有成功部署后调用一次部署结果卡；线上用 Playwright 跑 `light` 全流程 + 字体检查 + 静态资源 200 + `/api/wechat/status` 404 + 旧地址 404。

### 0.7 已知限制与后续可做
- 已知限制见第 8 节（短档子面向题少、五维全摇摆的极端作答、微信下载限制、照片不随分享、旧链接不兼容、无后端同步）。
- 后续可做：把 16 型解读扩成 32 份 A/T 差异化长文；子面向再补第 5 题提高短档粒度；导出 PDF 版海报；PWA 离线；可选的「按维度查看 2026 目标完成度」；a11y 细查（键盘焦点顺序、屏幕阅读器播报刻度）。

---

## 1. 第五轮改动清单

相对上一版（四维 8 / 14 / 22 题）：

1. **题型改为 7 级同意刻度**：每题一句具体行为陈述（如「连续几天都有饭局或活动，我会明显觉得被掏空。」），选项为 强烈不同意 → 不同意 → 有点不同意 → **既不同意也不反对** → 有点同意 → 同意 → 强烈同意，左右对称、中立居中。
2. **一屏一题、连续进度条**：去掉章节过场卡；顶部显示「第 n 题 / 共 N 题」与连续进度条；点击刻度后自动进入下一题（约 0.3 秒反馈）；支持 `← →` 移动、`Enter` 确认、数字键 `1–7` 直接选择；可随时「上一题」或「改题量」。
3. **题量扩到 24 / 40 / 60**：同一套 60 句陈述按「每维前 k 题」抽取并交错排列；每档覆盖五维与 15 个子面向，短档每维 4–5 题。
4. **五维 + 15 子面向**：Mind（E 外向 / I 内向）、Energy（S 实感 / N 直觉）、Nature（F 情感 / T 理智）、Tactics（J 计划 / P 随性）、Identity（A 自信 / T 摇摆）；每维 3 个子面向，每子面向 4 题（2 正向 2 反向键控）。
5. **类型代号含 `-A / -T`**：前四维落点 + Identity 后缀（如 `INFP-A`、`ESTJ-T`），共 32 种代号；16 型类型库保持完整双语，新增 A / T 身份层（判词、形容词、优势、盲点、建议、关键词、情绪映射）。
6. **报告结构重排**：类型概览（代号、类型名、身份节奏、判词、120–160 字解读、情绪/形容词/关键词/气质组）→ 五维分值条 → 子面向明细（哪些子面向把你推向这一侧）→ 每维作答证据（折叠明细，引用陈述 + 所选刻度 + 子面向 + 权重）→ 优势 → 容易卡住的地方 → 2027 具体建议 → 2027 目标 → 全部作答（折叠）。
7. **海报同步五维**：类型代号（含 `-A / -T`）为画面最大元素；五条极简维度条；一句类型判词；3 个由类型 + 身份决定的形容词；关键词与落款；版式与配色仍由种子随机，但限定在气质组白名单内。
8. **稳定性与摇摆**：同一份答案重复生成，五维分值、子面向分值、代号、情绪、关键词、建议完全一致；仅版式、配色、编号等版式性内容随种子变化。任一分值落在 43–57 视为「摇摆」，标牌与说明都按摇摆表述，代号按略偏一侧计入，不硬判。
9. **分享链接升级 v4**：`{v:4, l, n, a, p, s, t, g}`，答案改为 `-3..3` 整数；旧 v3 链接不再解析。
10. **移除旧「行为数据 / 年度账单」**：旧 22 题行为问卷被五维量表替换，相应数据卡与账单卡、章节卡一并删除；2027 目标推荐改为由五维分值与类型驱动。

---

## 2. 功能一览

### 开场与身份
- 封面展示样例海报（2160 × 2700 缩小预览），说明五维、题量、7 级刻度与隐私。
- 身份页：选预置头像或上传照片（裁成 512 × 512 JPEG 存本机）、填写昵称（可不填）；不需要登录。
- 顶部可切中 / 英；页脚有「推导说明」弹窗（五条要点）。

### 题量三档
| 档位 | 题数 | 每维题数 | 子面向覆盖 |
|---|---|---|---|
| 问少一点 light | 24 | Mind / Energy / Nature / Tactics 各 5，Identity 4 | 15 个全部覆盖（每维 1–2 题/子面向） |
| 问正常 normal | 40 | 每维 8 | 15 个全部覆盖（每维 2–3 题/子面向） |
| 问多一点 deep | 60 | 每维 12 | 每子面向 4 题（2 正 2 反） |

- 切档保留已填答案；已填答案在任何档位间都不丢。
- 每题编号 `q1..q60` 按「轮次 × 维度」交错排列，避免同维度连出。

### 作答交互
- 一屏一题，陈述为衬线大字；下方 7 个圆形刻度与文字标签。
- 点击刻度立即高亮并显示「你的选择 · 同意」等文案，约 0.3 秒后自动下一题。
- 键盘：`← →` 在 7 个刻度间移动焦点，`Enter` 确认；数字键 `1–7` 直接选择（1 = 强烈不同意 … 7 = 强烈同意）。
- 进度条为连续横条，顶部显示当前题号 / 总题数；「上一题」可回看修改；「改题量」回到题量页。
- 答案自动写入 `localStorage["yearpage.v1"]`。

### 2027 目标（系统推荐，用户挑选）
- 根据五维分值与类型 `goalBoost` 推荐 6 个目标（18 项池子，按类别去重）。
- 每个目标展示：内容、频率 / 衡量、维度依据（如「自我评价偏向 T（62%）——先把休息稳住」）、类型依据（如「与『远见建筑师』的 2027 建议同向」）。
- 用户挑 2–3 个；结果页可随时「修改目标」并重绘海报。

### 结果页
- 左栏海报预览 + 保存 PNG / 导出 Word / 换海报 / 分享 / 复制链接 / 重新回答。
- 右栏按小节分卡：
  1. **类型概览**：超大 `XXXX-A/T` 代号、类型名称、气质组、身份节奏、类型判词、类型解读（120–160 字）、身份说明、摇摆说明、情绪底色 / 形容词 / 关键词 / 气质组 4 格。
  2. **年度判词**：身份判词 + 最强两维 + 最明显子面向。
  3. **五维分值条**：五条 0–100 连续条，左右极字母与名称、百分比、落点、强度（明显 / 偏向 / 摇摆）。
  4. **子面向明细**：每维 3 条子面向小条 + 落点百分比 + 基于几题；高亮「推向」的子面向并汇总一句「推向 X 的子面向：…」。
  5. **每维作答证据**：五个可展开的 `<details>`，列出该维全部作答：陈述、所选刻度、子面向、`推向 I（+2）` 权重。
  6. **你的优势**（3 + 身份 1）、**容易卡住的地方**（3 + 身份 1）、**给 2027 的具体建议**（3 + 身份 1）。
  7. **2027 目标**、**全部作答**（折叠）。

### 双语
- 所有界面、60 句陈述、五维 / 子面向名称、16 型库、身份层、18 个目标、海报文案均中英一一对应；切换语言即时重绘，已填答案保留。

---

## 3. 规则引擎（`public/rules.js`）

### 计分
- 每题：`v ∈ [-3, 3]`（7 级刻度），`signed = key === 'right' ? v : -v`（奇数题同意推向右极，偶数题同意推向左极；每子面向 2 正 2 反）。
- 维度分：`mean = Σ signed / n`，`score = round(50 + 50 · tanh(mean / 2.6))`，clamp 0–100（0 = 左极，100 = 右极）。`mean = +1 → 68%`、`+2 → 82%`、`+3 → 91%`，与题量无关。
- 子面向分：同公式，只用落在该子面向的题。
- 落点：`score >= 50 → 右极字母`，否则左极；`|score - 50| <= 7` 记 `swing`（43–57）；`>= 20` 记 `clear`，其余 `lean`。
- 代号：`Mind + Energy + Nature + Tactics` 四个字母 + `-` + `Identity` 字母。
- 子面向推手：`pushes = 子面向落点与维度落点同侧 && 子面向 strength > 7`，按强度降序汇总。
- 证据排序：`|signed|` 降序、题号升序。

### 类型 + 强度决定的内容
- 类型库：16 型（名称、判词、3 形容词、120–160 字解读、3 优势、3 盲点、3 建议、2 关键词、2 情绪偏好、5 个目标加成）。
- 身份层：A 笃定型 / T 敏锐型（判词、解读、优势、盲点、建议、形容词、关键词）。
- 形容词 = 身份形容词 + 类型前 2 个形容词（共 3 个）。
- 优势 / 盲点 / 建议 = 类型 3 项 + 身份 1 项（共 4 项）。
- 情绪：按类型偏好 + 前四维平均强度选一个，再按 Identity 字母与强度映射到更紧 / 更松的对应情绪（确定性，无随机）。
- 关键词 = 类型 2 个 + 最强维度极词（全维摇摆时为「平衡」）。
- 判词 = 类型判词（概览引用）+ 身份判词 + 最强两维 + 最明显子面向。
- 2027 目标 = 18 项目标池的维度拟合分 + 类型 `goalBoost`（+5），按类别去重取前 6；文案含维度依据与类型依据。

### 稳定性与随机
- 随机种子只用于：海报版式（气质组白名单）、配色（气质组白名单，夜班固定 night）、编号、页码等版式性内容。
- 分值、落点、代号、子面向、情绪、关键词、形容词、建议、目标均只由答案与题量决定，跨种子完全一致。
- 60 题池子做 3 档随机作答测试（各 400 组）：32 种代号全部可达、无 NaN、跨种子 100% 稳定。

---

## 4. 设计系统与海报

### 字体（全部自托管，`public/fonts/`）
- `Fraunces`（拉丁衬线 + 斜体）、`Instrument Sans`（拉丁无衬线）
- `Noto Serif SC` 600、`Noto Sans SC` 400 / 500（按站内全部文案重新子集化为 woff2）
- 渲染海报前 `document.fonts.load` 等待字体就绪。

### 配色与印刷语言
- 低饱和纸色 6 套：燕麦纸、雾灰纸、米杏纸、象牙纸、青灰纸、墨黑纸（夜班特刊专用）；每套单一强调色。
- 期刊式刊头、发丝线分栏、`NO. XXXX`、裁切标记、套准标、纸张颗粒、孔版错位、入场券撕线。

### 海报（`public/poster.js`，逻辑 1080 × 1350 → 输出 2160 × 2700）
- 四个版式：`editorial` 期刊内页、`night` 夜班特刊、`ticket` 年度入场券、`riso` 孔版印刷。
- 气质组约束：NT → editorial/night/riso + mist/slate/ivory；NF → editorial/ticket/riso + oat/blush/ivory；SJ → editorial/ticket + oat/ivory/mist；SP → riso/ticket/night + blush/slate/oat。
- 核心元素：刊头；「2026 年，你是」+ 超大 `INFP-A` 代号（自动适配宽度）+ 「型 · 温柔理想家」；五条极简维度条（轴名、左右字母与百分比、中线、摇摆标记）；一句类型判词；3 个由类型 + 身份决定的形容词；年度关键词；参考声明；落款（头像、姓名、编号、页码、期号）。
- 入场券版式左栏另含 4 行类型解读；右存根含代号、类型名、气质组、五条迷你维度条、关键词、气质组说明、条码、编号。
- 「换一张海报」重掷种子直到版式或配色变化；类型、分值、形容词、关键词不变。

---

## 5. 目录结构

```
2026-year-report/
├── public/                 # 纯静态站点（直接托管这一层）
│   ├── index.html          # 单页外壳 + meta
│   ├── styles.css          # 设计系统、Likert 刻度、五维报告、移动端
│   ├── data.js             # 60 句陈述、五维 + 15 子面向、7 级刻度、三档题量、UI 文案
│   ├── rules.js            # 五维计分、类型库 16 型、身份层、情绪、目标、derive()
│   ├── poster.js           # Canvas 海报（4 版式 × 气质组约束）
│   ├── docx.js             # 零依赖 .docx（9 节报告）+ 纯文字版
│   ├── app.js              # 状态、Likert 作答、结果页、分享 v4、导出、弹窗
│   ├── favicon.svg
│   └── fonts/              # 自托管字体（含中文子集 woff2）
├── .gitignore
└── README.md
```

### 技术要点
- 原生 JS / CSS，无框架、无构建、无第三方运行时依赖；`localStorage["yearpage.v1"]` 保存进度。
- 分享 `?r=` base64url payload v4；不包含上传照片。
- `.docx` 用 stored（无压缩）ZIP + 手写 WordprocessingML，9 节：概览 / 五维 / 子面向 / 作答证据 / 优势 / 盲区 / 建议 / 目标 / 全部作答。
- 旧 v1 / v2 / v3 分享链接不再解析；旧本地答案（字符串选项）在读取时被清洗忽略。

---

## 6. 本地运行与部署

### 本地
```bash
cd public
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000
```
任何静态服务器（`npx serve`、Nginx、GitHub Pages、OSS/CDN）直接托管 `public/` 即可，全部功能可用。

### 部署
- 部署类型：**StaticWeb**（纯静态，直接上传 `public/` 内容，无服务端进程、无环境变量）。
- 线上地址：`https://2026-report.traesite.cn`（站点 `37rx3jg6pe6fo9v3qvr`，部署记录见第 10 节）。

---

## 7. 导出与保存（含真实限制）

### PNG 海报
- `canvas.toBlob('image/png')`，固定 2160 × 2700；文件名 `yearpage-2026-<编号>.png`。
- **桌面 / Android**：直接下载。
- **iOS Safari**：弹出大图弹窗，提示长按「存储图像 / 保存到相册」，支持系统分享时提供「用系统分享保存」。
- **微信内置浏览器**：弹出大图，提示长按「保存图片」或发送给「文件传输助手」再长按保存。

### Word 报告（`.docx`）
- 本机生成，弹窗说明；微信内置浏览器提示「在浏览器打开」，并提供「复制纯文字版」。
- iOS 保存到「文件」App；Android 保存到「下载」；桌面直接下载。

### 分享链接
- `?r=<base64url>`，payload v4；只读共享视图（横幅 + 「我也要写一张」），可换海报 / 保存 PNG / 导出 Word；不暴露编辑与重开。
- 上传照片仅存本机，不随链接传播。

---

## 8. 回归记录（第五轮）

自动化回归：Playwright + 本地静态服务（Chromium headless，移动端视口 390 × 844，iPhone UA）。

| 项目 | 结果 |
|---|---|
| 三档 × 中英 × 桌面/移动（light-zh、normal-en-mobile、deep-zh-mobile、deep-en-keyboard、normal-zh-mobile、light-en） | 6/6 通过；0 控制台错误 / 0 页面异常；均到达结果页并生成 2160 × 2700 海报 |
| Likert 作答 | 7 个刻度、中立居中、标签对称；点击自动进入下一题；`← →` 移动 + `Enter` 确认、数字键 `1–7` 选择均可用；进度条随作答推进；移动端 0 横向溢出 |
| 结果结构 | 类型代号正则 `^[EI][SN][TF][JP]-[AT]$`；5 条维度条；5 组子面向共 15 条；5 个证据折叠；8 条优势/盲点；4 条建议；无 NaN / undefined |
| 稳定性 | 同一份答案换种子重算：代号、五维、15 子面向分值 100% 一致；换海报只改版式/配色，不改代号与分值 |
| 摇摆 | 覆盖 0 / 1 / 5 个摇摆维度的样本；摇摆维度标牌为「摇摆」，说明列出具体维度，不硬判 |
| 分享复现 | 复制 v4 链接新开页面：相同代号与五维分值、显示共享横幅 |
| PNG | 桌面下载 855KB–1.2MB，PNG 头校验 2160 × 2700；移动端长按弹窗图片 naturalWidth 2160 |
| Word | 154KB–252KB；LibreOffice 成功转 PDF；含 01–09 节（概览 / 五维 / 子面向 / 证据 / 优势 / 盲区 / 建议 / 目标 / 作答） |
| 线上验收 | `https://2026-report.traesite.cn` 返回 200；3 套字体 `document.fonts.check` 均 true；light 24 题全流程得到 `INFJ-T`（5 维 / 15 子面向 / 5 证据折叠 / 8 条优势盲点 / 4 条建议 / 海报 2160×2700）；移动端 0 横向溢出 |
| 海报 | 32 种代号 × 中英 = 64 张全量渲染，无报错、尺寸全部 2160 × 2700；抽查编辑、入场券、夜班、孔版版式无溢出 |
| 字体 | 按最终文案重新子集化；三套中文字体对站内全部 CJK 字符覆盖 100% |
| 目标 | 6 张推荐卡均含维度依据与类型依据；选 2–3 个后结果页与 Word 同步；修改目标重绘海报 |

### 已知限制
- 中文子集只包含站内出现的约 1000 个字；用户昵称中的生僻字会回退到系统字体。
- 微信内置浏览器不能直接下载 `.docx`，只能「在浏览器打开」或复制纯文字版；微信内 PNG 以长按保存为主。
- 上传照片只存在本机 `localStorage`；清缓存或换设备不保留；分享链接不包含照片。
- 旧 v1/v2/v3 分享链接不再解析；旧本地进度中的字符串答案会被忽略，需要重新作答。
- 无后端，无法跨设备同步进度或做服务端统计（有意如此）。
- 本工具是自评量表，不是心理测量诊断；「参考 16Personalities 五维框架」仅指结构与问法，非官方、非 NERIS®。

---

## 9. 参考

| 参考 | 吸收的点 | 落到本项目 |
|---|---|---|
| [16Personalities 测试页](https://www.16personalities.com/free-personality-test) | 陈述句 + 7 级同意刻度、一屏一题、进度、中立居中 | Likert 题型、自动推进、键盘操作、连续进度条 |
| [16Personalities 框架说明](https://www.16personalities.com/articles/our-theory) | 五维（Mind / Energy / Nature / Tactics / Identity）+ 子面向、`-A / -T` 后缀、类型代号 | 五维 15 子面向、32 种代号、身份层 |
| [Strength of Individual Traits](https://www.16personalities.com/articles/strength-of-individual-traits/amp) | 0–100 连续分值、50 为中线、越靠近越弱 | `tanh` 连续分值、摇摆带、不硬判 |
| [Readwise](https://readwise.io/) / [Every](https://every.to/) | 暖纸色、衬线标题、期刊网格、极克制强调色 | 低饱和纸色、Fraunces + Noto Serif SC、发丝线与刊头 |
| [孔版印刷](https://en.wikipedia.org/wiki/Risograph) / 票据设计 | 错位重影、网点、裁切标记、套准标、撕线票根 | `riso` / `editorial` / `ticket` / `night` 四版式 |
| 网易云 / 支付宝年度报告 | 分层阅读、账单隐喻、分享复现 | 结果页分卡与折叠细节、分享链接复现同图 |

---

## 10. 部署记录

- 站点已改为纯静态（StaticWeb），无服务端、无环境变量、无账号体系；当前线上地址 `https://2026-report.traesite.cn`。
- 第五轮：`dep_6b2f3479efb1a8170cb615bc`（StaticWeb 纯静态；上传静态资源 1,024,988 字节 ≈ 1001 KB，限额 1 GB）。改动：Likert 7 级刻度一屏一题、24/40/60 三档、五维 + 15 子面向、32 种 `-A/-T` 代号、报告分节、五维海报、分享 v4、字体子集重生成。
