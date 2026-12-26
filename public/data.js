/* 岁页 YEARPAGE · content model (five-axis self-report, 7-point agree scale) */
(function () {
  const L = (zh, en) => ({ zh, en });

  /* ── seven-point agree scale (neutral centred, symmetric) ── */
  const scale = [
    { v: -3, zh: '强烈不同意', en: 'Strongly disagree', shortZh: '强烈不同意', shortEn: 'Strongly disagree' },
    { v: -2, zh: '不同意', en: 'Disagree', shortZh: '不同意', shortEn: 'Disagree' },
    { v: -1, zh: '有点不同意', en: 'Somewhat disagree', shortZh: '有点不同意', shortEn: 'Somewhat disagree' },
    { v: 0, zh: '既不同意也不反对', en: 'Neither agree nor disagree', shortZh: '中立', shortEn: 'Neutral' },
    { v: 1, zh: '有点同意', en: 'Somewhat agree', shortZh: '有点同意', shortEn: 'Somewhat agree' },
    { v: 2, zh: '同意', en: 'Agree', shortZh: '同意', shortEn: 'Agree' },
    { v: 3, zh: '强烈同意', en: 'Strongly agree', shortZh: '强烈同意', shortEn: 'Strongly agree' }
  ];

  /* ── five axes + 15 sub-facets ─────── */
  const dimensions = [
    {
      key: 'mind', left: 'E', right: 'I', zhName: '能量方向', enName: 'MIND',
      zhLeft: '外向', zhRight: '内向', enLeft: 'Extraverted', enRight: 'Introverted',
      facets: [
        { key: 'social', zhName: '社交主动', enName: 'Social', zhLeft: '主动发起', zhRight: '独处回电', enLeft: 'reaches out', enRight: 'recharges alone' },
        { key: 'express', zhName: '表达方式', enName: 'Expression', zhLeft: '边说边想', zhRight: '想好再说', enLeft: 'thinks aloud', enRight: 'thinks first' },
        { key: 'stim', zhName: '刺激需求', enName: 'Stimulation', zhLeft: '热闹充电', zhRight: '安静减负', enLeft: 'energised by buzz', enRight: 'calmed by quiet' }
      ]
    },
    {
      key: 'energy', left: 'S', right: 'N', zhName: '信息偏好', enName: 'ENERGY',
      zhLeft: '实感', zhRight: '直觉', enLeft: 'Observant', enRight: 'Intuitive',
      facets: [
        { key: 'concrete', zhName: '信息颗粒', enName: 'Detail', zhLeft: '具体细节', zhRight: '整体概念', enLeft: 'concrete detail', enRight: 'big picture' },
        { key: 'novelty', zhName: '新鲜程度', enName: 'Novelty', zhLeft: '熟悉惯例', zhRight: '新鲜可能', enLeft: 'the familiar', enRight: 'the new' },
        { key: 'practical', zhName: '关注时间', enName: 'Time focus', zhLeft: '当下实用', zhRight: '长远想象', enLeft: 'what works now', enRight: 'what could be' }
      ]
    },
    {
      key: 'nature', left: 'F', right: 'T', zhName: '决策依据', enName: 'NATURE',
      zhLeft: '情感', zhRight: '理智', enLeft: 'Feeling', enRight: 'Thinking',
      facets: [
        { key: 'logic', zhName: '决策顺序', enName: 'Decision order', zhLeft: '先顾感受', zhRight: '先讲道理', enLeft: 'feelings first', enRight: 'logic first' },
        { key: 'direct', zhName: '表达直接', enName: 'Directness', zhLeft: '委婉表达', zhRight: '直接指出', enLeft: 'tactful', enRight: 'blunt' },
        { key: 'harmony', zhName: '冲突处理', enName: 'Friction', zhLeft: '维护和气', zhRight: '就事论事', enLeft: 'keeps the peace', enRight: 'sticks to the point' }
      ]
    },
    {
      key: 'tactics', left: 'J', right: 'P', zhName: '生活节奏', enName: 'TACTICS',
      zhLeft: '计划', zhRight: '随性', enLeft: 'Judging', enRight: 'Prospecting',
      facets: [
        { key: 'plan', zhName: '计划程度', enName: 'Planning', zhLeft: '提前安排', zhRight: '临场发挥', enLeft: 'plans ahead', enRight: 'wings it' },
        { key: 'closure', zhName: '选择收束', enName: 'Closure', zhLeft: '尽快定下', zhRight: '保留选项', enLeft: 'closes early', enRight: 'keeps options open' },
        { key: 'order', zhName: '条理习惯', enName: 'Order', zhLeft: '清单条理', zhRight: '弹性随性', enLeft: 'lists and order', enRight: 'flexible and loose' }
      ]
    },
    {
      key: 'identity', left: 'A', right: 'T', zhName: '自我评价', enName: 'IDENTITY',
      zhLeft: '自信', zhRight: '摇摆', enLeft: 'Assertive', enRight: 'Turbulent',
      facets: [
        { key: 'confidence', zhName: '自我确认', enName: 'Confidence', zhLeft: '心里有底', zhRight: '常常复盘', enLeft: 'sure of myself', enRight: 'replays decisions' },
        { key: 'stress', zhName: '压力反应', enName: 'Stress', zhLeft: '压力下稳', zhRight: '压力下紧', enLeft: 'steady under pressure', enRight: 'tight under pressure' },
        { key: 'standard', zhName: '自我标准', enName: 'Standards', zhLeft: '够好就行', zhRight: '对自己很严', enLeft: 'good enough', enRight: 'very high bar' }
      ]
    }
  ];

  /* ── 60 concrete behaviour statements ──
     each axis has 12 statements; within an axis the order is:
     facet pattern [0,1,1,2,2,0,0,1,1,2,2,0], key pattern [right,left,...]
     odd items (1-based) agree → right pole; even items agree → left pole. */
  const raw = {
    mind: [
      ['聚会或长饭局结束回到家，我需要先安静一会儿，才有力气再开口说话。', 'After a party or a long dinner, I need some quiet time before I have the energy to talk again.'],
      ['到了一个全是陌生人的场合，我通常是先开口认识人的那一个。', 'In a room full of strangers, I am usually one of the first to start a conversation.'],
      ['开会或群聊时，我习惯先把想法在心里过一遍，再决定说不说出口。', 'In meetings or group chats, I run an idea through my head before I say it out loud.'],
      ['我常常是一边说一边想，说着说着思路才慢慢清楚。', 'I often figure out what I think by saying it — the idea becomes clear mid-sentence.'],
      ['连续几天都有饭局或活动，我会明显觉得被掏空。', 'A few days in a row of dinners and events leaves me visibly drained.'],
      ['周末把见朋友、出门的安排排满，我反而更有精神。', 'A weekend packed with seeing friends and going out gives me more energy, not less.'],
      ['加了新同事或新朋友的微信，我很少主动先发消息。', 'After adding a new colleague or acquaintance, I rarely send the first message.'],
      ['电梯里遇到熟人，我会顺势聊上几句，而不是低头看手机。', 'When I run into someone I know in the elevator, I strike up a chat rather than look at my phone.'],
      ['我习惯把情绪留到独处时再处理，不在人前表露。', 'I prefer to sit with my feelings alone and only talk about them once they have settled.'],
      ['遇到不开心的事，我会马上想找个人说一说。', 'If something upsets me, I want to tell someone about it right away.'],
      ['一个人待着的周末，比热闹的聚会更让我恢复。', 'A quiet weekend alone restores me more than a lively party does.'],
      ['一个人待久了，我会主动约人出来吃饭或聊天。', 'After too long by myself, I am the one who reaches out to make plans.']
    ],
    energy: [
      ['看完一部电影，我更容易记住具体情节，而不是它想表达什么隐喻。', 'After a film, I remember the specific scenes much better than the metaphor behind them.'],
      ['别人给我讲一件事，我常会顺着想到背后的原因或别的可能。', 'When someone tells me something, I often jump to the reasons or possibilities behind it.'],
      ['点外卖或下馆子，我常点吃过的那几样，不太愿意踩雷。', 'When ordering food, I stick to a few things I know I like rather than risk a miss.'],
      ['看到一条没走过的路或一家没试过的店，我会想进去看看。', 'If I spot a street or a shop I have never tried, I want to go in and see.'],
      ['买东西时，我先看参数、价格和评价，再决定要不要买。', 'Before buying something, I check the specs, the price and the reviews.'],
      ['我常花时间想几年后的事，哪怕眼下还用不上。', 'I spend time thinking about what could happen years from now, even if it is of no use today.'],
      ['学新东西时，我喜欢先看具体步骤和例子，再谈原理。', 'When learning something new, I want the concrete steps and examples before the theory.'],
      ['比起眼前已经发生的事，我更容易被「如果……会怎样」的假设吸引。', 'I am drawn to “what if” questions more than to what is already in front of me.'],
      ['同一家店、同一条路线，我可以重复很久，不太觉得腻。', 'I can eat at the same place or walk the same route for a long time without getting bored.'],
      ['同一套流程重复做久了，我很快就会想换一种做法。', 'Doing the same process for long makes me want to try a different way.'],
      ['别人跟我聊一个还没落地的大计划，我会先问「第一步做什么」。', 'When someone describes a big plan that is not real yet, my first question is “what is step one?”'],
      ['我会因为一个想法有意思就投入时间，哪怕暂时看不到回报。', 'I will put time into an idea just because it is interesting, even if the payoff is not clear yet.']
    ],
    nature: [
      ['朋友来诉苦，我会先陪着听，而不是马上给建议。', 'When a friend comes to vent, I listen first rather than jump in with solutions.'],
      ['做决定时，我会先把利弊列出来，再考虑别人怎么想。', 'When making a decision, I list the pros and cons first and consider people’s feelings after.'],
      ['要指出别人的问题时，我会先绕一下，尽量不让人难堪。', 'If I need to point out a problem, I soften it first so the other person does not lose face.'],
      ['发现方案有问题，我会当场直接指出来，不太在意气氛。', 'If I see a flaw in a plan, I say so on the spot, even if the mood cools.'],
      ['团队里有人意见不合，我常先当那个打圆场的人。', 'When people in a group disagree, I am often the one who smooths things over.'],
      ['讨论时我更在意事情本身对不对，不太在意谁高兴谁不高兴。', 'In a discussion I care more about whether the point is right than who feels good about it.'],
      ['别人跟我讲他们的难处，我很容易跟着一起难受。', 'When someone tells me what they are going through, it is easy for me to feel it with them.'],
      ['即使对方是我很亲近的人，我也很难因为感情改变对一件事的判断。', 'Even with someone close to me, I find it hard to change my judgment of a matter out of affection.'],
      ['拒绝别人时，我会想一个委婉的说法，或者先解释半天。', 'When I say no, I look for a gentle way to put it, or explain at length first.'],
      ['如果同事效率低拖了进度，我会直接告诉他问题在哪。', 'If a colleague is slow and holds up the work, I tell them plainly where the problem is.'],
      ['为了不让气氛变僵，我有时会先放下自己的立场。', 'To keep the mood from turning awkward, I sometimes set my own position aside.'],
      ['我常觉得把话说明白，比维持表面的和气更重要。', 'I often think saying things plainly matters more than keeping the surface peace.']
    ],
    tactics: [
      ['出门旅行前，我会把每天的路线和住处提前安排好。', 'Before a trip, I plan the route and where to stay for each day.'],
      ['比起提前排好行程，我更喜欢到了当地再看情况。', 'Rather than a fixed itinerary, I prefer to see how the day goes when I get there.'],
      ['面对几个选项，我会尽快定下来，不想一直悬着。', 'When I have several options, I decide quickly — I do not like leaving it hanging.'],
      ['即使已经有一个不错的方案，我也常想再留几个备选。', 'Even when I have a decent plan, I like to keep a few alternatives open.'],
      ['我习惯把要做的事写成清单，做完一项划掉一项。', 'I like to write my tasks on a list and cross them off one by one.'],
      ['我的桌面或文件夹常有点乱，但我知道东西大概在哪。', 'My desk or folders are a bit messy, but I roughly know where things are.'],
      ['约人见面，我会提前几天把时间和地点敲定。', 'When meeting someone, I nail down the time and place a few days ahead.'],
      ['计划突然被打乱，我通常能很快调整，不太受影响。', 'When a plan falls apart, I usually adjust quickly and do not mind much.'],
      ['一件任务没做完，我会一直惦记，直到把它收尾。', 'An unfinished task stays on my mind until I close it out.'],
      ['换工作、搬家这类事，我常拖到最后一刻才做决定。', 'With things like a job change or a move, I often leave the decision to the last minute.'],
      ['我会给每天的工作排出先后顺序，再开始动手。', 'I rank the day’s work before I start, then work through it in order.'],
      ['同一时间开着几件事对我来说很自然，不一定要做完一件再开始下一件。', 'Having several things going at once feels natural to me; I do not need to finish one before starting the next.']
    ],
    identity: [
      ['做完一个决定后，我很少反复想「当时要是选另一个就好了」。', 'After making a decision, I rarely replay what would have happened if I had chosen otherwise.'],
      ['事情结束后，我常会复盘自己哪里做得不够好。', 'Once something is over, I often go back over where I fell short.'],
      ['遇到突发状况，我通常能先稳住，再一件件处理。', 'When something unexpected hits, I usually steady myself first and deal with it one piece at a time.'],
      ['事情一多，我容易睡不好，或反复想着还没做完的部分。', 'When too much is going on, I sleep badly or keep thinking about what is still unfinished.'],
      ['一件事做到八成就够好了，我不会再反复改。', 'Eighty percent done is good enough — I do not keep going back to revise.'],
      ['交出去的东西，我常会忍不住再检查几遍才放心。', 'Before handing in work, I often check it over several times before I feel okay.'],
      ['我很少拿自己和别人比较，觉得按自己的节奏来就行。', 'I rarely compare myself with others; my own pace is fine with me.'],
      ['别人一句随口的评价，我可能会记很久。', 'A casual remark from someone else can stay with me for a long time.'],
      ['被批评之后，我一般很快就能翻篇，继续做下一件事。', 'After criticism, I usually move on quickly and get on with the next thing.'],
      ['在截止日期前，我常会紧张到反复检查，怕出错。', 'Near a deadline I often get tense and check everything repeatedly, afraid of mistakes.'],
      ['别人夸我做得好，我通常就接受了，不会觉得「其实还不够」。', 'When someone says I did well, I usually just take it — I do not think “not really enough”.'],
      ['我给自己定的标准，常常比身边人对我的要求还高。', 'The standards I set for myself are often higher than what people around me expect.']
    ]
  };
  const FACET_PATTERN = [0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2, 0];
  const questions = [];
  for (let r = 0; r < 12; r++) {
    dimensions.forEach(dim => {
      const pair = raw[dim.key][r];
      questions.push({
        id: 'q' + (questions.length + 1),
        dim: dim.key,
        seq: r + 1,
        facet: dim.facets[FACET_PATTERN[r]].key,
        key: r % 2 === 0 ? 'right' : 'left',
        text: L(pair[0], pair[1])
      });
    });
  }

  /* ── three lengths: ~24 / 40 / 60, each covering all 5 axes and 15 facets ── */
  const tiers = [
    { id: 'light', count: 24, zh: '问少一点', en: 'Lighter', zhMeta: '24 题 · 约 4 分钟', enMeta: '24 questions · about 4 min', zhDesc: '每维 4–5 题，15 个子面向全部覆盖，够算出完整五维结果。', enDesc: '4–5 questions per axis, all 15 sub-facets covered — enough for a full five-axis result.' },
    { id: 'normal', count: 40, zh: '问正常', en: 'Standard', zhMeta: '40 题 · 约 7 分钟', enMeta: '40 questions · about 7 min', zhDesc: '每维 8 题，子面向与作答证据更完整。', enDesc: '8 questions per axis for fuller sub-facets and answer evidence.' },
    { id: 'deep', count: 60, zh: '问多一点', en: 'Deeper', zhMeta: '60 题 · 约 10 分钟', enMeta: '60 questions · about 10 min', zhDesc: '60 句全部作答，每维 12 题、每个子面向 4 题，得到最稳的分值。', enDesc: 'All 60 statements — 12 per axis and 4 per sub-facet for the steadiest scores.' }
  ];
  const tierQuestions = {
    light: questions.filter(q => q.seq <= (q.dim === 'identity' ? 4 : 5)).map(q => q.id),
    normal: questions.filter(q => q.seq <= 8).map(q => q.id),
    deep: questions.map(q => q.id)
  };

  /* low-saturation paper stocks + one accent each */
  const palettes = [
    { id: 'oat', zh: '燕麦纸', en: 'Oat Paper', dark: false, paper: '#F1ECE1', card: '#F8F4EA', ink: '#20241F', muted: '#6C6A5F', accent: '#A5472F', line: '#D5CCBB' },
    { id: 'mist', zh: '雾灰纸', en: 'Mist Paper', dark: false, paper: '#ECEEEA', card: '#F6F7F3', ink: '#1C2522', muted: '#64706A', accent: '#2F5D50', line: '#CBD2CB' },
    { id: 'blush', zh: '米杏纸', en: 'Blush Paper', dark: false, paper: '#F2E9E1', card: '#FAF4ED', ink: '#2A2420', muted: '#736A62', accent: '#9A4A3B', line: '#DACCC0' },
    { id: 'ivory', zh: '象牙纸', en: 'Ivory Paper', dark: false, paper: '#F4F0E6', card: '#FBF8F0', ink: '#1F2320', muted: '#6C6A5E', accent: '#8A5A2B', line: '#D8D0BF' },
    { id: 'slate', zh: '青灰纸', en: 'Slate Paper', dark: false, paper: '#E7ECE9', card: '#F2F6F3', ink: '#1B2422', muted: '#5F6F69', accent: '#8C3B2E', line: '#C6D0CC' },
    { id: 'night', zh: '墨黑纸', en: 'Ink Night', dark: true, paper: '#171C1A', card: '#202623', ink: '#F1ECE0', muted: '#A9A79C', accent: '#C96A4A', line: '#39423E' }
  ];

  const styles = [
    { id: 'editorial', zh: '期刊内页', en: 'Editorial' },
    { id: 'night', zh: '夜班特刊', en: 'Night Edition' },
    { id: 'ticket', zh: '年度入场券', en: 'The Ticket' },
    { id: 'riso', zh: '孔版印刷', en: 'Risograph' }
  ];

  const ui = {
    brand: L('岁页 YEARPAGE', 'YEARPAGE'),
    navHow: L('推导说明', 'How it works'),
    langToggle: L('EN', '中文'),
    ariaClose: L('关闭', 'Close'),
    noAnswer: L('未作答', 'Not answered'),

    coverKicker: L('2026 年度类型报告 · THE 2026 TYPE REPORT', 'THE 2026 TYPE REPORT · 岁页 YEARPAGE'),
    coverTitleA: L('五条刻度，', 'Five scales,'),
    coverTitleB: L('量出你的 2026。', 'one 2026 you.'),
    coverLead: L('24 / 40 / 60 句具体行为陈述，每句用 7 级同意刻度作答，中间是「既不同意也不反对」。参考 16Personalities 五维框架（非官方）：Mind、Energy、Nature、Tactics、Identity 各得一个 0–100 连续分值与 3 个子面向，合成带 -A / -T 后缀的类型代号、判词、形容词与 2027 建议。', '24, 40 or 60 concrete behaviour statements, each answered on a 7-point agree scale with “neither agree nor disagree” in the middle. A five-axis framework inspired by 16Personalities (not official): Mind, Energy, Nature, Tactics and Identity each get a continuous 0–100 score and three sub-facets, forming a type code with an -A / -T suffix, a verdict, adjectives and 2027 advice.'),
    coverCta: L('开始回顾', 'Start the review'),
    coverMeta: L('24 / 40 / 60 题 · 五维 + 15 子面向 · 32 种类型代号 · 中英切换 · PNG 与 Word 导出', '24 / 40 / 60 questions · five axes + 15 sub-facets · 32 type codes · bilingual · PNG & Word export'),
    coverPrivacy: L('答案只留在你的设备里，不上传、不追踪。', 'Your answers stay on your device. Nothing uploaded, nothing tracked.'),
    coverSampleTag: L('海报预览 · 2160 × 2700 印刷稿', 'Poster preview · 2160 × 2700 print sheet'),
    coverNote: L('翻到 2026 的最后一页', 'Turn to the last page of 2026'),
    ticker: L('五维 MIND · ENERGY · NATURE · TACTICS · IDENTITY · 15 子面向 · 32 类型代号 · 7 级刻度 · 2027 NEXT · ', 'FIVE AXES MIND · ENERGY · NATURE · TACTICS · IDENTITY · 15 SUB-FACETS · 32 TYPE CODES · 7-POINT SCALE · 2027 NEXT · '),

    howModalTitle: L('五维类型是怎么算出来的', 'How the five-axis type is derived'),
    howModalLead: L('参考 16Personalities 五维框架的自评量表（非官方，非 NERIS®）。每题是一句具体行为陈述，用 7 级刻度作答；中立选项在正中间，左右对称。', 'A self-report scale inspired by the 16Personalities five-axis framework (not official, not NERIS®). Each item is a concrete behaviour statement answered on a 7-point scale with the neutral option centred.'),
    howPoint1: L('五个维度各有左右两极：Mind（外向 E / 内向 I）、Energy（实感 S / 直觉 N）、Nature（情感 F / 理智 T）、Tactics（计划 J / 随性 P）、Identity（自信 A / 摇摆 T）。每维再拆 3 个子面向，共 15 个。', 'Five axes, each with two poles: Mind (E/I), Energy (S/N), Nature (F/T), Tactics (J/P) and Identity (A/T). Each axis splits into three sub-facets — 15 in total.'),
    howPoint2: L('每维是 0–100 的连续分值，不是二选一。同一份答案重复生成，分值与代号完全不变，只有版式与措辞随种子变化。靠近 50 的维度标为「摇摆」，按略偏一侧计入代号，不硬判。', 'Each axis is a continuous 0–100 score, not a binary. The same answers always give the same scores and code; only layout and wording change with the seed. An axis near 50 is marked “swing” and counted by its slight lean instead of being forced.'),
    howPoint3: L('类型代号由前四个维度各取一个字母，再加 Identity 后缀（如 INFP-A / ESTJ-T）。类型名称、判词、形容词、情绪、关键词与 2027 建议都由类型 + 五维强度共同决定，不会和类型矛盾。', 'The code takes one letter from each of the first four axes plus an Identity suffix (e.g. INFP-A / ESTJ-T). Type name, verdict, adjectives, mood, keywords and 2027 advice are driven by the type plus axis strength — never contradicting it.'),
    howPoint4: L('结果页分小节呈现：类型概览、五维分值条、子面向明细（哪些子面向把你推向这一侧）、每维作答证据、优势、容易卡住的地方、2027 具体建议与目标。', 'The report unfolds in sections: overview, five axis bars, sub-facet detail (which facets pushed each axis), answer evidence per axis, strengths, blind spots, concrete 2027 advice and goals.'),
    howClose: L('知道了', 'Got it'),

    identityKicker: L('第 00 页 · 署名', 'PAGE 00 · BYLINE'),
    identityTitleA: L('先留个名字，', 'Leave a name,'),
    identityTitleB: L('和一张脸。', 'and a face.'),
    identityLead: L('选一个预置头像，或上传一张照片；照片只在本机压缩保存，不会上传。', 'Pick a preset avatar or upload a photo. Photos are compressed and kept on this device only.'),
    identityName: L('怎么称呼你', 'What should we call you'),
    identityNamePh: L('可不填，会使用默认称呼', 'Optional — a default will be used'),
    identityAvatar: L('选一个头像', 'Pick an avatar'),
    identityUpload: L('上传照片', 'Upload photo'),
    identityUploadHint: L('JPG / PNG / WebP，会裁成方形并只存本机', 'JPG / PNG / WebP — cropped square, stored locally only'),
    identityUploaded: L('已使用上传的照片', 'Using your uploaded photo'),
    identityCta: L('下一步：选择题量', 'Next: choose length'),
    identityPrivacy: L('不需要登录，也没有账号。所有答案只留在浏览器里。', 'No login, no account. Everything stays in your browser.'),
    identityErrorType: L('请选择 JPG、PNG 或 WebP 图片。', 'Please choose a JPG, PNG or WebP image.'),
    identityErrorBig: L('图片太大了，请选 15MB 以内的照片。', 'That image is too large — please pick one under 15MB.'),

    tierKicker: L('选择题量', 'CHOOSE A LENGTH'),
    tierTitleA: L('这一份报告，', 'How long should'),
    tierTitleB: L('你想翻多厚？', 'this report be?'),
    tierLead: L('三档 24 / 40 / 60 题，都来自同一套 60 句具体行为陈述，每档都覆盖五个维度与 15 个子面向。短档每维仍有 4–5 题，足够算出完整五维结果。先选一档，之后随时可以回来改，已填的答案会保留。', 'All three lengths — 24, 40 and 60 — draw from the same 60 concrete behaviour statements and cover all five axes and 15 sub-facets. Even the short set gives each axis 4–5 questions, enough for a full five-axis result. Pick one now — you can change it anytime and your answers are kept.'),
    tierSelected: L('已选', 'Selected'),
    tierCta: L('用这一档开始', 'Start with this length'),
    tierBack: L('返回上一步', 'Back'),
    tierNote: L('三档使用同一套计分方式与类型库；题量只影响每维与子面向的题数与证据条数。', 'All three use the same scoring method and type library; length only changes how many questions and evidence rows you get.'),
    tierChanged: L('题量已改为「{tier}」，已填的答案都保留着。', 'Length changed to “{tier}”. Your answers are kept.'),
    tierLabel: L('题量：{tier}', 'Length: {tier}'),

    quizBack: L('上一题', 'Back'),
    quizNext: L('下一题', 'Next'),
    quizFinish: L('继续：挑选 2027 目标', 'Next: pick 2027 goals'),
    quizSelected: L('已选', 'selected'),
    quizPickMulti: L('最多选 {n} 个', 'Pick up to {n}'),
    quizMaxToast: L('最多选 {n} 个，留点余地给别的。', 'Up to {n} — leave some room for the rest.'),
    quizStep: L('第 {n} 题 / 共 {total} 题', 'Question {n} of {total}'),
    quizAutoSave: L('答案自动保存在本机', 'Answers save on this device'),
    quizChangeTier: L('改题量', 'Change length'),
    quizTierPrefix: L('题量', 'Length'),
    typeSingle: L('同意程度', 'AGREE SCALE'),
    typeMulti: L('多选', 'MULTI CHOICE'),
    quizScaleHint: L('这句话有多像你？', 'How much does this sound like you?'),
    quizKeyboardHint: L('点击选择 · 或按 ← → 移动、Enter 确认、数字键 1–7', 'Click to answer · or use ← → then Enter, or keys 1–7'),
    quizSelectedLabel: L('你的选择', 'YOUR ANSWER'),
    chapterKicker: L('第 {num} 章 / 共 06 章', 'CHAPTER {num} OF 06'),
    chapterEnter: L('进入这一章', 'Enter this chapter'),
    chapterBack: L('回到上一题', 'Back to the last question'),
    chapterMeta: L('本章 {n} 题 · 已翻过 {done} / {total} 页', '{n} questions in this chapter · {done} / {total} pages turned'),

    goalsKicker: L('最后一页 · 系统推荐', 'THE LAST PAGE · RECOMMENDED'),
    goalsTitleA: L('2027，', 'In 2027,'),
    goalsTitleB: L('系统替你挑了 6 件事。', 'six things picked for you.'),
    goalsLead: L('根据你的五维类型与维度强度推荐，不用自己写。挑 2–3 个最想做的；它们会出现在结果页和 Word 报告里。', 'Recommended from your five-axis type and axis strength — nothing to type. Pick the 2–3 you most want; they will appear on your result page and Word report.'),
    goalPickHint: L('点一下选中，最多 3 个', 'Tap to select, up to 3'),
    goalWhy: L('推荐依据', 'Why this'),
    goalSelectedTag: L('已选', 'PICKED'),
    goalCount: L('已选 {n} / 3', '{n} / 3 picked'),
    goalMinToast: L('至少选 2 个目标，才算把 2027 安排明白。', 'Pick at least two goals to make 2027 concrete.'),
    goalMaxToast: L('最多选 3 个，留点余地给别的。', 'Up to 3 — leave some room for the rest.'),
    goalsCta: L('用这 {n} 个目标生成年度报告', 'Make my report with these {n} goals'),
    goalsEditCta: L('保存目标，回到报告', 'Save goals and return'),
    goalsSaved: L('2027 目标已更新，海报已重新生成。', '2027 goals updated — your poster has been redrawn.'),
    goalsBack: L('回到上一题', 'Back to the last question'),
    goalsBackToReport: L('返回报告', 'Back to report'),
    goalsHint: L('目标由你的类型与五维强度共同推荐，之后还能回来改。', 'Goals are recommended from your type and five-axis strength. You can edit them later.'),

    generatingTitle: L('正在排版你的 2026 年度类型报告', 'Typesetting your 2026 type report'),
    generatingA: L('汇总五维与子面向…', 'Scoring five axes and sub-facets…'),
    generatingB: L('匹配 32 种类型代号…', 'Matching 32 type codes…'),
    generatingC: L('排版、编号、落款…', 'Typesetting, numbering, signing off…'),

    resultKicker: L('你的 2026 年度类型报告', 'YOUR 2026 TYPE REPORT'),
    resultTitleA: L('这一页，', 'This page'),
    resultTitleB: L('由五条刻度算出。', 'is computed from five scales.'),
    resultLead: L('参考 16Personalities 五维框架的自评量表（非官方）。根据你的 {n} 个作答，算出 Mind、Energy、Nature、Tactics、Identity 五个连续分值、15 个子面向与带 -A / -T 后缀的类型代号，并推导出判词、形容词、情绪、关键词与 2027 建议。', 'A five-axis self-report inspired by the 16Personalities framework (not official). Your {n} answers produce continuous scores for Mind, Energy, Nature, Tactics and Identity, 15 sub-facets, a type code with an -A / -T suffix, then a verdict, adjectives, mood, keywords and 2027 advice.'),
    resultShuffle: L('换一张海报', 'Shuffle poster'),
    resultSave: L('保存海报 PNG', 'Save poster PNG'),
    resultSaveDocx: L('导出 Word 报告', 'Export Word report'),
    resultShare: L('分享给朋友', 'Share'),
    resultCopy: L('复制链接', 'Copy link'),
    resultRestart: L('重新回答', 'Start over'),
    resultSeed: L('海报编号', 'Poster no.'),
    resultLangNote: L('2160 × 2700 · 印刷稿', '2160 × 2700 · print sheet'),
    resultIndex: L('全部作答', 'All answers'),
    resultIndexHint: L('展开全部回答', 'Show all answers'),
    resultCopyDone: L('链接已复制，打开即可复现同一张海报。', 'Link copied — it reproduces the same poster.'),
    resultCopyFail: L('复制失败，请手动复制地址栏链接。', 'Copy failed — copy the address bar link manually.'),

    resultTypeKicker: L('01 · 类型概览 · 五维自评（参考 16Personalities 框架，非官方）', '01 · OVERVIEW · FIVE-AXIS SELF-REPORT INSPIRED BY 16PERSONALITIES (NOT OFFICIAL)'),
    resultTypePrefix: L('你是', 'You are'),
    resultTypeSuffix: L('型', ''),
    resultTypeNameLabel: L('类型名称', 'TYPE NAME'),
    resultTemperamentLabel: L('气质组', 'TEMPERAMENT'),
    resultIdentityLabel: L('身份节奏', 'IDENTITY'),
    resultTypeDescLabel: L('类型解读', 'TYPE READING'),
    resultStrengthTitle: L('你的优势', 'YOUR STRENGTHS'),
    resultBlindTitle: L('容易卡住的地方', 'WHERE YOU GET STUCK'),
    resultAdviceTitle: L('给 2027 的具体建议', 'CONCRETE ADVICE FOR 2027'),
    resultStrengthLabel: L('你的优势', 'STRENGTHS'),
    resultBlindLabel: L('容易卡住的地方', 'BLIND SPOTS'),
    resultAdviceLabel: L('2027 建议', 'ADVICE FOR 2027'),
    resultDimsTitle: L('五维分值条', 'FIVE AXIS SCORES'),
    resultDimsKicker: L('02 · 0–100 连续分值 · 靠近 50 为摇摆', '02 · CONTINUOUS 0–100 · NEAR 50 = SWING'),
    resultFacetsTitle: L('子面向明细', 'SUB-FACETS'),
    resultFacetsKicker: L('03 · 哪些子面向把你推到了这一侧', '03 · WHICH SUB-FACETS PUSHED EACH AXIS'),
    resultFacetPushers: L('推向 {letter} 的子面向：{list}', 'Sub-facets pushing {letter}: {list}'),
    resultFacetNone: L('这一维的子面向都靠近中线，没有明显推手。', 'All sub-facets sit near the midline — no clear pusher.'),
    resultFacetBasis: L('基于 {n} 题', '{n} questions'),
    resultFacetSwing: L('摇摆', 'SWING'),
    resultDimLeft: L('{pct}%', '{pct}%'),
    resultDimSwing: L('摇摆', 'SWING'),
    resultDimClear: L('明显', 'CLEAR'),
    resultDimLean: L('偏向', 'LEANS'),
    resultSwingNote: L('摇摆提示：{dims} 靠近中线，按略偏一侧计入代号，不必把自己钉死在一侧。', 'Swing note: {dims} sits near the midline and is counted by its slight lean — don’t nail yourself to one side.'),
    resultSwingNone: L('五个维度都离中线较远，类型指向清晰。', 'All five axes sit well away from the midline — the type points clearly.'),
    resultDimEvidenceTitle: L('哪几句把你推到了这一侧', 'WHAT PUSHED EACH AXIS'),
    resultDimEvidenceKicker: L('04 · 每一维的作答证据', '04 · EVIDENCE BEHIND EVERY AXIS'),
    resultPushedTo: L('推向 {letter} · 权重 {w}', 'pushes {letter} · weight {w}'),
    resultEvidenceEmpty: L('这一档没有落到该维度的题目。', 'No question in this length feeds this axis.'),
    resultEvidenceExpand: L('展开这一维的作答', 'Show answers for this axis'),
    resultEvidenceCount: L('{n} 题', '{n} answers'),
    resultEmotionLabel: L('情绪底色', 'MOOD'),
    resultAdjectiveLabel: L('由类型决定的形容词', 'TYPE-DRIVEN ADJECTIVES'),
    resultKeywordLabel: L('年度关键词', 'KEYWORDS'),
    resultConclusionLabel: L('类型代号', 'TYPE CODE'),
    resultDataTitle: L('行为数据', 'BEHAVIOUR DATA'),
    resultDataKicker: L('THE YEAR IN NUMBERS', '行为数据'),
    resultBillTitle: L('2026 年度账单', 'THE 2026 STATEMENT'),
    resultBillPaid: L('已归档', 'FILED'),
    resultBillNo: L('编号', 'No.'),
    billRows: L('主要力气|作息|屏幕|情绪频率|恢复方式|线下见面|主要花费|最值的一笔|最不像自己|最值的事|2027 状态', 'MAIN EFFORT|SLEEP|SCREENS|MOOD FREQUENCY|RECOVERY|IN-PERSON MEETS|MAIN SPEND|BEST BUY|OUT OF CHARACTER|MOST WORTHWHILE|STATE FOR 2027'),
    resultGoalsTitle: L('2027 目标', 'GOALS FOR 2027'),
    resultGoalsSub: L('由类型与五维强度推荐，挑 2–3 个', 'Recommended from your type and axes; pick 2–3'),
    resultGoalsEdit: L('修改目标', 'Edit goals'),
    resultGoalsEmpty: L('还没有选 2027 目标。', 'No 2027 goals picked yet.'),
    resultGoalsEmptyCta: L('去挑 2027 目标', 'Pick 2027 goals'),
    resultGoalDue: L('频率 / 衡量', 'Cadence / measure'),
    resultNoDerivation: L('这一档的题目较少，结论基于已有选择。', 'This length asks fewer questions; the verdict uses what was asked.'),
    goalWhyType: L('类型依据', 'Why for your type'),

    sharedBanner: L('这是 {name} 的 2026 年度报告', "This is {name}'s 2026 report"),
    sharedCta: L('我也要写一张', 'Make mine'),
    sharedNote: L('由岁页 YEARPAGE 生成 · 2026 年度类型报告', 'Made with Yearpage · The 2026 Type Report'),
    sharedLead: L('朋友把 TA 的年度类型报告分享给了你。你也可以选一个题量，用五维自评生成一份自己的。', 'A friend shared their annual type report with you. Pick a length and derive one of your own from five scales.'),

    saveModalTitle: L('保存你的 2026 海报', 'Save your 2026 poster'),
    saveModalIos: L('长按下方图片，选择「存储图像」或「保存到相册」。', 'Long-press the image below, then choose “Save Image” or “Add to Photos”.'),
    saveModalWechat: L('长按上方图片，选「保存图片」存进相册；也可以点右上角「…」发送给朋友，或发给「文件传输助手」再长按保存。', 'Long-press the image above and choose “Save Image”; or tap “…” to send it to a friend or to “File Transfer”, then save it from there.'),
    saveModalAndroid: L('长按图片保存到相册，或点下面的按钮下载。', 'Long-press to save, or download with the button below.'),
    saveModalShare: L('用系统分享保存', 'Save via system share'),
    saveModalDownload: L('下载 PNG', 'Download PNG'),
    saveModalClose: L('关闭', 'Close'),
    saveModalTip: L('已生成 2160 × 2700 高清 PNG，适合发朋友圈。', '2160 × 2700 HD PNG, made for sharing.'),
    saveModalWechatNote: L('微信里直接下载图片常被拦截，长按保存是最稳的方式。', 'Direct image downloads are often blocked in WeChat — long-press to save is the reliable route.'),
    savedToast: L('已开始下载海报 PNG。', 'Your poster PNG is downloading.'),
    savedFail: L('保存失败，请长按图片保存。', "Couldn't save automatically — long-press the image instead."),

    docxModalTitle: L('导出 Word 年度报告', 'Export the Word report'),
    docxModalLead: L('已在本机生成 .docx：包含类型概览、五维分值、子面向明细、每维作答证据、优势与盲点、2027 建议与目标。文件不上传服务器。', 'Your .docx was generated on this device: overview, five axis scores, sub-facet detail, answer evidence per axis, strengths & blind spots, 2027 advice and goals. Nothing is uploaded.'),
    docxWechatTip: L('微信内置浏览器通常不能直接下载 .docx。请点右上角「…」→「在浏览器打开」，在系统浏览器里下载，再发给「文件传输助手」存到手机或电脑。', 'WeChat’s built-in browser usually cannot download .docx files. Tap “…” (top right) → “Open in Browser”, download there, then send it to “File Transfer” to keep it.'),
    docxIosTip: L('iOS 会下载到「文件」App；在「文件」里打开，或分享到微信「文件传输助手」。', 'On iOS it saves to the Files app; open it there or share it to WeChat’s “File Transfer”.'),
    docxAndroidTip: L('Android 会保存到「下载」文件夹，可在通知栏或文件管理器里找到，再发给微信「文件传输助手」。', 'On Android it saves to Downloads — find it in notifications or Files, then send it to WeChat’s “File Transfer”.'),
    docxDesktopTip: L('桌面浏览器会直接下载到「下载」文件夹。', 'Desktop browsers save it straight to Downloads.'),
    docxWechatLimit: L('说明：微信内置浏览器不支持直接保存 .docx；「在浏览器打开」是可行路径。页面同时提供「复制纯文字版」，可直接粘贴到「文件传输助手」或笔记。', 'Note: WeChat’s in-app browser does not support saving .docx directly; “Open in Browser” is the supported route. You can also copy the plain-text version and paste it into “File Transfer” or Notes.'),
    docxDownload: L('下载 Word (.docx)', 'Download Word (.docx)'),
    docxShare: L('用系统分享发送', 'Share via system'),
    docxCopyText: L('复制纯文字版', 'Copy plain text'),
    docxCopied: L('纯文字版已复制，可粘贴到微信「文件传输助手」或笔记。', 'Plain text copied — paste it into WeChat “File Transfer” or Notes.'),
    docxBuilding: L('正在生成 Word 报告…', 'Building your Word report…'),
    docxFail: L('生成 Word 报告失败，请重试或先保存海报。', "Couldn't build the Word report — try again or save the poster first."),
    docxToast: L('已开始下载 Word 报告。', 'Your Word report is downloading.'),
    copyLinkForBrowser: L('复制本页链接，在浏览器打开', 'Copy link to open in a browser'),

    footerTagline: L('一份由五维自评推导的 2026 年度类型报告。', 'A 2026 type report derived from five self-report scales.'),
    footerMeta: L('答案只在本机 · 中英双语 · 可导出 PNG 与 Word', 'Answers stay local · bilingual · PNG & Word export'),
    footHow: L('推导说明', 'How it works')
  };

  window.YP_DATA = { tiers, tierQuestions, questions, dimensions, scale, palettes, styles, ui };
})();
