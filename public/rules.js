/* 岁页 YEARPAGE · rule engine v3: five axes (inspired by 16Personalities — not official) + 15 sub-facets + 32 type codes */
(function () {
  const D = window.YP_DATA;
  const L = (zh, en) => ({ zh, en });

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffled(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function seedCode(seed) { return (seed >>> 0).toString(36).toUpperCase().padStart(5, '0').slice(-4); }
  function lowerFirst(s) {
    s = String(s || '');
    if (!s) return s;
    if (/^[A-Z]{2,}/.test(s)) return s;
    return s[0].toLowerCase() + s.slice(1);
  }
  function findQ(id) { return D.questions.find(q => q.id === id); }
  function scaleEntry(v) { return D.scale.find(s => s.v === v) || null; }
  function scaleLabel(v, lang) { const s = scaleEntry(v); return s ? (lang === 'zh' ? s.zh : s.en) : ''; }

  /* ── scoring: five axes + 15 sub-facets ── */
  const DIMS = D.dimensions;
  const DIM_KEYS = DIMS.map(d => d.key);
  const SWING_BAND = 7;   // |score - 50| <= 7 → swing
  const CLEAR_BAND = 20;  // |score - 50| >= 20 → clear
  const SCORE_K = 2.6;    // tanh(mean / 2.6): mean +1 → 68%, +2 → 82%, +3 → 91%

  function tierIds(tier) { return D.tierQuestions[tier] || D.tierQuestions.normal; }
  function answeredFor(answers, tier) {
    const a = answers || {};
    return tierIds(tier).map(id => findQ(id)).filter(q => q && typeof a[q.id] === 'number' && !isNaN(a[q.id]))
      .map(q => {
        const v = Math.max(-3, Math.min(3, Math.round(a[q.id])));
        return { q, v, signed: q.key === 'right' ? v : -v };
      });
  }
  function scoreOf(values) {
    if (!values.length) return null;
    const mean = values.reduce((s, x) => s + x, 0) / values.length;
    const p = Math.tanh(mean / SCORE_K);
    const score = Math.max(0, Math.min(100, Math.round(50 + 50 * p)));
    const diff = Math.abs(score - 50);
    return { score, swing: diff <= SWING_BAND, strength: diff, intensity: diff <= SWING_BAND ? 'swing' : (diff >= CLEAR_BAND ? 'clear' : 'lean') };
  }
  function computeDims(answers, tier) {
    const rows = answeredFor(answers, tier || 'normal');
    return DIMS.map(dim => {
      const own = rows.filter(r => r.q.dim === dim.key);
      const sc = scoreOf(own.map(r => r.signed)) || { score: 50, swing: true, strength: 0, intensity: 'swing' };
      const letter = sc.score >= 50 ? dim.right : dim.left;
      const facets = dim.facets.map(f => {
        const frows = own.filter(r => r.q.facet === f.key);
        const fsc = scoreOf(frows.map(r => r.signed)) || { score: 50, swing: true, strength: 0, intensity: 'swing' };
        const fLetter = fsc.score >= 50 ? dim.right : dim.left;
        return {
          key: f.key, name: f.zhName, nameEn: f.enName,
          leftName: f.zhLeft, rightName: f.zhRight, enLeftName: f.enLeft, enRightName: f.enRight,
          score: fsc.score, leftPct: 100 - fsc.score, rightPct: fsc.score,
          letter: fLetter, swing: fsc.swing, strength: fsc.strength, intensity: fsc.intensity,
          n: frows.length, pushes: fLetter === letter && fsc.strength > SWING_BAND
        };
      });
      return {
        key: dim.key, left: dim.left, right: dim.right,
        leftName: dim.zhLeft, rightName: dim.zhRight, enLeftName: dim.enLeft, enRightName: dim.enRight,
        dimName: dim.zhName, dimNameEn: dim.enName,
        score: sc.score, leftPct: 100 - sc.score, rightPct: sc.score,
        letter, swing: sc.swing, strength: sc.strength, intensity: sc.intensity,
        n: own.length, facets
      };
    });
  }
  function dimsMap(dims) {
    const m = {};
    dims.forEach(d => { m[d.key] = d; });
    return m;
  }

  const TEMPERAMENTS = {
    NT: { zh: '分析家', en: 'Analysts', descZh: '以逻辑、系统与长期可能性为先。', descEn: 'Logic, systems and long-range possibility first.', styles: ['editorial', 'night', 'riso'], palettes: ['mist', 'slate', 'ivory'] },
    NF: { zh: '外交家', en: 'Diplomats', descZh: '以意义、共情与人的可能性为先。', descEn: 'Meaning, empathy and human potential first.', styles: ['editorial', 'ticket', 'riso'], palettes: ['oat', 'blush', 'ivory'] },
    SJ: { zh: '守护者', en: 'Sentinels', descZh: '以秩序、责任与可预期的稳定为先。', descEn: 'Order, responsibility and dependable stability first.', styles: ['editorial', 'ticket'], palettes: ['oat', 'ivory', 'mist'] },
    SP: { zh: '探索者', en: 'Explorers', descZh: '以当下的手感、行动与新鲜体验为先。', descEn: 'Present craft, action and fresh experience first.', styles: ['riso', 'ticket', 'night'], palettes: ['blush', 'slate', 'oat'] }
  };

  /* ── 16-type library (bilingual, hand-written) ── */
  const TYPE_LIBRARY = [
    /* ── Analysts NT ── */
    {
      code: 'INTJ', temp: 'NT', nameZh: '远见建筑师', nameEn: 'The Architect',
      verdictZh: '你先把世界拆成结构，再按自己的图纸重建。',
      verdictEn: 'You take the world apart into systems, then rebuild it to your own drawings.',
      adjZh: ['清醒的远见者', '独立', '步步为营'], adjEn: ['clear-eyed', 'independent', 'deliberate'],
      descZh: '你习惯先看清系统怎么运转，再决定自己站在哪里。独处让你恢复，抽象的可能比眼前的琐事更能抓住你；做判断时，你更信逻辑与长期收益，也愿意为一条更优的路径提前收束、慢慢布局。别人觉得你冷静，其实你只是把热度藏进了计划里，等它按图纸慢慢长出来，也自有分寸。',
      descEn: 'You read how a system works before deciding where to stand. Solitude restores you, possibilities pull harder than chores, and you trust logic and long-term payoff over momentary comfort. You close options early and lay out the path in advance; what looks like coldness is warmth kept inside the plan, waiting to grow to scale.',
      strengthsZh: ['拆解复杂问题', '长期布局', '独立判断'], strengthsEn: ['sees the structure', 'long-horizon planning', 'independent judgment'],
      blindZh: ['把情绪当噪音', '标准过高、难以委托', '容易忽略当下感受'], blindEn: ['treating feelings as noise', 'standards too high to delegate', 'overlooking the present'],
      adviceZh: ['每月留一天完全不规划', '把「在意」说出口一次', '允许一个低效但开心的选择'], adviceEn: ['keep one unscheduled day a month', 'say “I care” out loud once', 'allow one inefficient, enjoyable choice'],
      kwZh: ['结构', '远见'], kwEn: ['structure', 'foresight'],
      emotions: ['clear_light', 'quiet_stubborn'],
      goalBoost: ['finish', 'learn', 'sleep', 'read', 'tidy']
    },
    {
      code: 'INTP', temp: 'NT', nameZh: '逻辑漫游者', nameEn: 'The Logician',
      verdictZh: '你的大脑总在给万物找一套更好的解释。',
      verdictEn: 'Your mind keeps looking for a better explanation for everything.',
      adjZh: ['好奇', '抽离', '思路清奇'], adjEn: ['curious', 'detached', 'original-minded'],
      descZh: '你被「为什么」牵着走，喜欢把想法拆开、翻面、再拼回去。独处是默认电量，人群热闹却耗电；比起现成答案，你更享受推演的过程。你不太按日程生活，常常在最后一刻才收束，也因此保有别人没有的松弛与创意；只是有些关心，需要你多说一句才算送达，别让沉默替你说完。',
      descEn: '“Why” moves you: you take ideas apart, flip them over and put them back together. Solitude is your default charge and crowds drain you; you enjoy working things out more than accepting ready answers. You rarely live by a schedule and often close things at the last minute — just remember that some care only lands once you say it.',
      strengthsZh: ['概念拆解', '独立验证', '冷幽默与创意'], strengthsEn: ['conceptual analysis', 'independent verification', 'dry wit and originality'],
      blindZh: ['想得多、动手晚', '容易忘掉现实琐事', '回避情绪对话'], blindEn: ['thinking long, starting late', 'forgetting practical chores', 'dodging emotional talks'],
      adviceZh: ['给一个想法设 7 天截止', '每周按时吃三顿早饭', '主动向一个人说出困惑'], adviceEn: ['give one idea a 7-day deadline', 'eat breakfast on time 3 days a week', 'tell one person what you are stuck on'],
      kwZh: ['推演', '好奇'], kwEn: ['reasoning', 'curiosity'],
      emotions: ['clear_light', 'slow_aftertaste'],
      goalBoost: ['learn', 'read', 'screen', 'sleep', 'rest']
    },
    {
      code: 'ENTJ', temp: 'NT', nameZh: '指挥官', nameEn: 'The Commander',
      verdictZh: '你看见目标，就会顺手把路也修出来。',
      verdictEn: 'You see a goal and start paving the road toward it.',
      adjZh: ['决断', '有推进力', '目标感强'], adjEn: ['decisive', 'driving', 'goal-driven'],
      descZh: '你天生对「下一步」敏感：目标在哪、谁来做、什么时候收口，你很快就有答案。人群对你不是消耗而是燃料，你愿意站出来定方向、担结果；做判断时以效率和长期收益为先，不太被一时的情绪拖住。你的强势里藏着想把事情真正做成的责任感，也别忘了偶尔停下来听一听。',
      descEn: 'You sense the next move fast: where the goal is, who does what, when to close. People fuel rather than drain you, and you step up to set direction and own the result. You judge by efficiency and long-term payoff, rarely swayed by passing moods — the force is responsibility, so remember to pause and listen too.',
      strengthsZh: ['快速决策', '推动落地', '组织他人'], strengthsEn: ['fast decisions', 'driving execution', 'organising people'],
      blindZh: ['听不进慢意见', '把休息当浪费', '语气容易过硬'], blindEn: ['impatient with slower input', 'treating rest as waste', 'coming across too hard'],
      adviceZh: ['每周留一晚不安排任务', '开会时最后发言', '问一次「你还好吗」'], adviceEn: ['keep one task-free evening a week', 'speak last in one meeting', 'ask someone “are you okay?” once'],
      kwZh: ['推进', '决断'], kwEn: ['momentum', 'decisiveness'],
      emotions: ['bright_steady', 'taut_string'],
      goalBoost: ['finish', 'move', 'save', 'learn', 'sleep']
    },
    {
      code: 'ENTP', temp: 'NT', nameZh: '灵感辩手', nameEn: 'The Debater',
      verdictZh: '你靠不断换角度，把死路走成岔路。',
      verdictEn: 'You keep changing angles until a dead end becomes a crossroads.',
      adjZh: ['机敏', '爱折腾', '脑洞大'], adjEn: ['quick-witted', 'restless', 'inventive'],
      descZh: '你喜欢新点子、新玩法、新的可能性，规则对你来说更像可以商量的草稿。和人碰撞想法会点亮你，独处太久反而发闷；你享受辩论与试错的过程，常同时开好几条线。你的随性不是散漫，而是相信更好的答案会在动起来之后出现；真正难的，是替自己选一条路走到底，才算真的赢。',
      descEn: 'You are drawn to new ideas, new games, new possibilities; rules feel like drafts open to negotiation. Bouncing thoughts off people lights you up and too much solitude goes flat. You enjoy the sparring and the trial and error, often running several threads at once — the real challenge is choosing one road and walking it to the end.',
      strengthsZh: ['快速联想', '破局', '带动气氛'], strengthsEn: ['rapid association', 'reframing problems', 'energising a room'],
      blindZh: ['开头多、收尾少', '挑战过头', '计划容易跳票'], blindEn: ['many starts, few finishes', 'pushing buttons too far', 'plans that slip'],
      adviceZh: ['挑一件事在 3 月底前收尾', '把灵感记进同一个清单', '每月固定存一笔钱'], adviceEn: ['finish one thing by end of March', 'keep ideas in one list', 'save a fixed amount monthly'],
      kwZh: ['破局', '可能'], kwEn: ['reframing', 'possibility'],
      emotions: ['clear_light', 'rolling_heat'],
      goalBoost: ['weekend', 'learn', 'ask', 'save', 'move']
    },
    /* ── Diplomats NF ── */
    {
      code: 'INFJ', temp: 'NF', nameZh: '深海引路人', nameEn: 'The Advocate',
      verdictZh: '你总能看见别人没说出口的那一层。',
      verdictEn: 'You notice the layer people leave unsaid.',
      adjZh: ['敏锐', '笃定', '有温度'], adjEn: ['perceptive', 'quietly certain', 'warm'],
      descZh: '你对人的情绪和动机有天然的雷达，常常在别人开口前就感觉到变化。独处帮你把感受整理清楚，但你并不怕靠近人；做决定时，你会先想「这对人意味着什么」，再想规则是否合理。你心里有一套很坚定的价值，不常解释，却很难被撼动；也正因为看得太清楚，偶尔要学会把别人的课题还回去。',
      descEn: 'You have a natural radar for moods and motives, often sensing a shift before anyone speaks. Solitude helps you sort what you feel, yet you are not afraid of closeness; you ask what a decision means for people before asking whether the rule is fair. A quiet set of values holds you steady — just remember to hand other people’s burdens back.',
      strengthsZh: ['深度共情', '看见潜力', '长期专注意义'], strengthsEn: ['deep empathy', 'seeing potential', 'sustained focus on meaning'],
      blindZh: ['过度承担', '把不满憋回去', '容易理想化他人'], blindEn: ['carrying too much', 'swallowing resentment', 'idealising people'],
      adviceZh: ['每月拒绝一件不想做的事', '把感受写成一句话', '留一天只照顾自己'], adviceEn: ['decline one thing a month', 'write your feeling in one sentence', 'keep one day for yourself'],
      kwZh: ['洞察', '共情'], kwEn: ['insight', 'empathy'],
      emotions: ['restrained_warm', 'slow_aftertaste'],
      goalBoost: ['mood', 'rest', 'read', 'boundary', 'ask']
    },
    {
      code: 'INFP', temp: 'NF', nameZh: '温柔理想家', nameEn: 'The Mediator',
      verdictZh: '你把世界放得很轻，却把心里的原则放得很重。',
      verdictEn: 'You hold the world lightly and your inner principles heavily.',
      adjZh: ['柔软', '真诚', '有想象力'], adjEn: ['gentle', 'sincere', 'imaginative'],
      descZh: '你靠内心的价值感生活：什么对、什么美、什么值得，你其实很清楚，只是不常争辩。独处是你的补给站，安静时思绪会跑得很远；面对人群你温和配合，却需要很久才真正敞开心扉。你不太爱规划，更愿意跟着感觉把一件事做成它该有的样子，也常常在别人看不见的地方认真坚持。',
      descEn: 'You live by an inner sense of what is right, beautiful and worth keeping — clear to you, rarely argued aloud. Solitude refuels you and quiet lets your thoughts travel far; among people you are gentle and accommodating, yet slow to truly open up. You don’t love schedules and follow the feel of a thing until it becomes what it should be.',
      strengthsZh: ['价值感清晰', '创造与表达', '温柔地坚持'], strengthsEn: ['strong inner compass', 'creativity and expression', 'gentle persistence'],
      blindZh: ['回避冲突', '想太多、做太慢', '对自己太苛刻'], blindEn: ['avoiding conflict', 'overthinking, slow to act', 'being hard on yourself'],
      adviceZh: ['每周动手做完一件小事', '对一件不想做的事说「不」', '把 2027 的一个目标写下来'], adviceEn: ['finish one small thing weekly', 'say no once', 'write down one 2027 goal'],
      kwZh: ['理想', '真心'], kwEn: ['ideals', 'sincerity'],
      emotions: ['restrained_warm', 'quiet_stubborn'],
      goalBoost: ['mood', 'read', 'boundary', 'rest', 'weekend']
    },
    {
      code: 'ENFJ', temp: 'NF', nameZh: '温暖的领航员', nameEn: 'The Protagonist',
      verdictZh: '你走到哪里，都会下意识地把人聚到一起。',
      verdictEn: 'Wherever you go, you quietly gather people together.',
      adjZh: ['热忱', '有感染力', '体贴'], adjEn: ['warm-hearted', 'inspiring', 'attentive'],
      descZh: '你天生会照顾气氛，也真心关心身边的人过得好不好。人群是你的充电器，你从互动里获得能量，也愿意主动搭桥、鼓励别人；做判断时，关系与感受通常比冷冰冰的规则更有分量。你很会为别人规划，却偶尔忘了给自己留一格空白；当你愿意说出自己的需要，温柔才更长久。',
      descEn: 'You naturally look after the mood of a room and genuinely care how people are doing. People charge you: you build bridges, cheer others on, and weigh relationships and feelings over cold rules. You are good at planning for everyone else and occasionally forget to leave a blank slot for yourself — saying what you need makes the warmth last.',
      strengthsZh: ['凝聚人心', '鼓励他人', '有温度地组织'], strengthsEn: ['bringing people together', 'encouraging others', 'organising with care'],
      blindZh: ['太在意评价', '报喜不报忧', '习惯把自己排最后'], blindEn: ['over-attuned to approval', 'hiding your own strain', 'putting yourself last'],
      adviceZh: ['每周留半天不回复消息', '把真实疲惫告诉一个人', '每月留一天完全不安排'], adviceEn: ['keep half a day offline weekly', 'tell one person you are tired', 'keep one unscheduled day'],
      kwZh: ['连接', '热忱'], kwEn: ['connection', 'warmth'],
      emotions: ['bright_steady', 'restrained_warm'],
      goalBoost: ['meet', 'family', 'mood', 'move', 'rest']
    },
    {
      code: 'ENFP', temp: 'NF', nameZh: '自由的点火者', nameEn: 'The Campaigner',
      verdictZh: '你总能在一件普通小事里，看见一整个新世界。',
      verdictEn: 'You can find a whole new world inside an ordinary little thing.',
      adjZh: ['鲜活', '好奇', '有感染力'], adjEn: ['vivid', 'curious', 'enthusiastic'],
      descZh: '你的能量来自人和可能性：聊着聊着就冒出新点子，看见喜欢的就想去试。独处太久你会闷，但热闹过后也需要自己消化；你更相信感受和意义，而不是一成不变的流程。你不太受计划束缚，常靠一股热劲把事情推起来，再在途中慢慢找到方向；把热情收束成一件事，会很有力量。',
      descEn: 'Your energy comes from people and possibilities: a conversation sparks an idea and off you want to try it. Too much solitude goes stale, though after the noise you need time to digest; you trust feeling and meaning more than fixed process. Schedules don’t hold you — momentum gets things going, and focus is the next level.',
      strengthsZh: ['点燃气氛', '发现可能', '真诚连接'], strengthsEn: ['sparking energy', 'spotting possibilities', 'genuine connection'],
      blindZh: ['三分钟热度', '计划容易散', '情绪波动偏大'], blindEn: ['jumping between passions', 'plans that scatter', 'moods that swing widely'],
      adviceZh: ['给一个热情设 30 天期限', '每周运动两次', '每月存下一点钱'], adviceEn: ['give one passion 30 days', 'move twice a week', 'save a little monthly'],
      kwZh: ['可能', '热忱'], kwEn: ['possibility', 'spark'],
      emotions: ['rolling_heat', 'bright_steady'],
      goalBoost: ['weekend', 'meet', 'move', 'save', 'learn']
    },
    /* ── Sentinels SJ ── */
    {
      code: 'ISTJ', temp: 'SJ', nameZh: '秩序守护者', nameEn: 'The Logistician',
      verdictZh: '你答应的事，会按步骤一件不落做到底。',
      verdictEn: 'What you promise gets done, step by step, nothing missed.',
      adjZh: ['可靠', '严谨', '踏实'], adjEn: ['dependable', 'methodical', 'grounded'],
      descZh: '你相信看得见、摸得着的东西：时间表、清单、把事做完。独处让你恢复，但你并不排斥人；你更愿意用行动而不是表态来建立信任。做判断时，你依据事实、经验和规则，不喜欢临时变卦，也愿意为了长期稳定提前收束、按部就班。别人眼里的小事，在你手里会被认真对待到底。',
      descEn: 'You trust what can be seen and touched: schedules, lists, things finished. Solitude restores you though you hardly avoid people; trust is built by what you do, not what you announce. You judge from facts, experience and rules, dislike last-minute changes, and treat small things with the seriousness they deserve.',
      strengthsZh: ['执行力', '责任感', '细节把控'], strengthsEn: ['follow-through', 'reliability', 'attention to detail'],
      blindZh: ['抗拒变化', '太讲规则', '情绪不常表达'], blindEn: ['resisting change', 'rule-bound', 'feelings kept inside'],
      adviceZh: ['每月试一件没做过的小事', '把休息写进日程', '对在意的人多说一句'], adviceEn: ['try one new small thing monthly', 'schedule your rest', 'say one warm sentence out loud'],
      kwZh: ['秩序', '可靠'], kwEn: ['order', 'reliability'],
      emotions: ['bright_steady', 'quiet_stubborn'],
      goalBoost: ['save', 'finish', 'sleep', 'tidy', 'move']
    },
    {
      code: 'ISFJ', temp: 'SJ', nameZh: '安静的守护者', nameEn: 'The Defender',
      verdictZh: '你把关心藏在细节里，等人慢慢发现。',
      verdictEn: 'You hide care inside details and let people find it slowly.',
      adjZh: ['细心', '温和', '可靠'], adjEn: ['attentive', 'gentle', 'steadfast'],
      descZh: '你记得别人的偏好，也记得该做的事；日子在你手里被安排得妥帖安稳。独处是你的休息方式，熟悉的人和小圈子让你安心；做决定时，你会在规则与别人的感受之间找一个都不受伤的位置。你很少喊累，却常常默默承担最多；偶尔把「我也需要」说出口，并不会让你变得不可靠。',
      descEn: 'You remember people’s preferences and what needs doing; under your hands, days become tidy and safe. Solitude is how you rest, and familiar faces put you at ease. When deciding, you look for the spot where rules and feelings both stay unhurt. You rarely say you’re tired, yet carry the most — saying “I need” won’t make you less reliable.',
      strengthsZh: ['体贴入微', '稳定可靠', '记得重要细节'], strengthsEn: ['thoughtful care', 'steadiness', 'remembering what matters'],
      blindZh: ['不会拒绝', '容易委屈自己', '害怕变动'], blindEn: ['trouble saying no', 'swallowing your own needs', 'fearing change'],
      adviceZh: ['每周留一件只为自己做的事', '拒绝一次不合理的请求', '把疲惫说出口'], adviceEn: ['one thing just for you weekly', 'decline one unfair ask', 'name your tiredness'],
      kwZh: ['守护', '稳妥'], kwEn: ['care', 'steadiness'],
      emotions: ['restrained_warm', 'bright_steady'],
      goalBoost: ['family', 'meet', 'sleep', 'meal', 'ask']
    },
    {
      code: 'ESTJ', temp: 'SJ', nameZh: '雷厉风行的管家', nameEn: 'The Executive',
      verdictZh: '你习惯把混乱整理成清单，然后一件件划掉。',
      verdictEn: 'You turn chaos into a checklist, then cross items off one by one.',
      adjZh: ['干练', '直接', '有条理'], adjEn: ['capable', 'direct', 'organised'],
      descZh: '你相信秩序能把事情做好：定目标、排顺序、盯结果。和人协作让你有劲，你也愿意站出来扛事；做判断时，事实、规则和效率比含糊的感受更有说服力。你不喜欢拖泥带水，也不太习惯停下来休息，常把「把事做完」当成对自己和别人的交代；慢一点听人说完，会让你更稳。',
      descEn: 'You believe order gets things done: set the goal, sequence the steps, watch the result. Working with people energises you and you’re willing to carry responsibility; facts, rules and efficiency persuade you more than vague feelings. You dislike dragging things out and rarely pause — listening a little longer will make you steadier still.',
      strengthsZh: ['组织推进', '直言不讳', '负责到底'], strengthsEn: ['organising and executing', 'straight talk', 'owning the outcome'],
      blindZh: ['忽略他人感受', '不太肯停', '控制欲偏强'], blindEn: ['missing others’ feelings', 'not stopping', 'over-controlling'],
      adviceZh: ['每周留一晚不安排任务', '听别人说完再回应', '每月留一天完全不安排'], adviceEn: ['one task-free evening weekly', 'listen fully before replying', 'one unscheduled day monthly'],
      kwZh: ['执行', '条理'], kwEn: ['execution', 'order'],
      emotions: ['bright_steady', 'taut_string'],
      goalBoost: ['finish', 'save', 'move', 'tidy', 'sleep']
    },
    {
      code: 'ESFJ', temp: 'SJ', nameZh: '热心的组织者', nameEn: 'The Consul',
      verdictZh: '你在的地方，总有人被照顾得很好。',
      verdictEn: 'Wherever you are, someone is being looked after well.',
      adjZh: ['热心', '周到', '有条理'], adjEn: ['warm', 'considerate', 'organised'],
      descZh: '你天然会注意到谁没被照顾到，也愿意把大家的日子安排得顺顺当当。人群让你有电，被需要让你踏实；做决定时，你会优先考虑关系与感受，同时也不忘把该做的事按时完成。你重视传统与承诺，常常是那个把散落的人重新聚起来的人；也请记得，你不需要靠照顾所有人来证明自己。',
      descEn: 'You notice who is being left out and gladly keep everyone’s days running smoothly. People charge you and being needed steadies you; you weigh relationships and feelings first without forgetting to finish what’s due. You value tradition and promises, and often gather scattered people back together — just remember you don’t have to earn worth by caring for everyone.',
      strengthsZh: ['照顾他人', '组织活动', '记得承诺'], strengthsEn: ['caring for others', 'organising gatherings', 'keeping promises'],
      blindZh: ['太在意别人怎么看', '不会拒绝', '容易忽略自己'], blindEn: ['worrying what others think', 'trouble saying no', 'neglecting yourself'],
      adviceZh: ['每周留半天只给自己', '拒绝一次不想去的局', '把真实感受告诉一个人'], adviceEn: ['half a day just for you weekly', 'skip one gathering you don’t want', 'tell one person how you really feel'],
      kwZh: ['照应', '人情'], kwEn: ['care', 'togetherness'],
      emotions: ['restrained_warm', 'bright_steady'],
      goalBoost: ['family', 'meet', 'meal', 'mood', 'rest']
    },
    /* ── Explorers SP ── */
    {
      code: 'ISTP', temp: 'SP', nameZh: '冷静的巧手', nameEn: 'The Virtuoso',
      verdictZh: '你话不多，但手一动，问题就松动了。',
      verdictEn: 'You say little; once your hands move, the problem loosens.',
      adjZh: ['冷静', '手巧', '独立'], adjEn: ['cool-headed', 'hands-on', 'self-reliant'],
      descZh: '你更相信亲手试出来的答案，而不是听来的道理。独处让你自在，需要时也能利落和人配合；你不喜欢被安排，遇事习惯先看现场、再决定怎么做。做判断时你讲究实际效果，情绪不轻易上脸，但真正在意的东西，你会一直修到能用为止；偶尔多说一句，会让在乎你的人更安心。',
      descEn: 'You trust what you’ve tried yourself more than what you’ve been told. Solitude sits well with you, yet you work smoothly with others when needed; you dislike being scheduled and like to read the situation before deciding. You judge by what works and keep fixing what you care about until it runs — a few more words will reassure the people who care.',
      strengthsZh: ['动手解决', '临场冷静', '独立自足'], strengthsEn: ['practical problem-solving', 'calm under pressure', 'self-reliance'],
      blindZh: ['话太少', '回避长远规划', '情感表达偏少'], blindEn: ['saying too little', 'dodging long-term plans', 'few emotional words'],
      adviceZh: ['给一件事设 3 月底前期限', '每周和一个人认真吃顿饭', '把想法说出口一句'], adviceEn: ['set an end-of-March deadline', 'one real meal with someone weekly', 'say one thought out loud'],
      kwZh: ['动手', '冷静'], kwEn: ['hands-on', 'cool head'],
      emotions: ['quiet_stubborn', 'clear_light'],
      goalBoost: ['move', 'tidy', 'finish', 'sleep', 'screen']
    },
    {
      code: 'ISFP', temp: 'SP', nameZh: '温柔的体验家', nameEn: 'The Adventurer',
      verdictZh: '你跟着感受走，却把每一步都走得很好看。',
      verdictEn: 'You follow your feelings and somehow make every step beautiful.',
      adjZh: ['温柔', '随性', '有审美'], adjEn: ['gentle', 'easygoing', 'aesthetic'],
      descZh: '你对当下的气味、光线和心情很敏感，喜欢按自己的节奏过日子。独处让你回血，和少数亲近的人待着也舒服；你不爱争辩，更愿意用行动和作品表达自己。做决定时，你在意的是「这样对不对味」，而不是别人眼里的效率与计划；你的温柔不是没主见，只是不想惊动世界。',
      descEn: 'You are tuned to the scent, light and mood of the moment, and like to live at your own pace. Solitude refills you and a few close people feel just as good; you avoid arguing and speak through actions and made things. What matters is whether it feels right, not efficiency in someone else’s eyes — your gentleness is not a lack of opinion.',
      strengthsZh: ['审美感受', '活在当下', '温和包容'], strengthsEn: ['aesthetic sense', 'presence', 'quiet acceptance'],
      blindZh: ['拖延规划', '回避冲突', '情绪容易闷着'], blindEn: ['putting off plans', 'avoiding conflict', 'bottling feelings'],
      adviceZh: ['每周固定做完一件小事', '每月留一笔钱', '对一件不舒服的事开口'], adviceEn: ['finish one small thing weekly', 'set aside a little monthly', 'speak up about one discomfort'],
      kwZh: ['感受', '审美'], kwEn: ['feeling', 'taste'],
      emotions: ['slow_aftertaste', 'restrained_warm'],
      goalBoost: ['weekend', 'mood', 'sun', 'sleep', 'move']
    },
    {
      code: 'ESTP', temp: 'SP', nameZh: '敏捷的行动派', nameEn: 'The Entrepreneur',
      verdictZh: '你先跳下去，再在半空里想怎么落地。',
      verdictEn: 'You jump first, then figure out the landing mid-air.',
      adjZh: ['敢冲', '机敏', '会来事'], adjEn: ['bold', 'sharp', 'street-smart'],
      descZh: '你反应快、爱刺激，现场越热闹越能激发你。人群是你的能量场，你擅长在真实互动里抓机会；做判断时看效果、看当下，不被繁文缛节绑住。你不爱提前写死计划，更相信走一步看一步，边做边调整，常常凭直觉就能找到最省力的路；若肯替未来留一手，你会走得更远。',
      descEn: 'You’re quick, stimulation-loving, and sharpest when the room is alive. People are your energy field and you spot openings in real interaction; you judge by results and the present moment, unbothered by ceremony. You don’t like plans set in stone — step, look, adjust — and find the least-effort route by instinct; keeping one hand on the future will take you further.',
      strengthsZh: ['临场应变', '行动力', '社交直觉'], strengthsEn: ['thinking on your feet', 'bias to action', 'social instinct'],
      blindZh: ['冲动决定', '忽略长期', '耐心不足'], blindEn: ['impulsive calls', 'neglecting the long term', 'short patience'],
      adviceZh: ['每月固定存一笔钱', '给一个冲动设 24 小时冷静期', '每周留一天慢下来'], adviceEn: ['save a fixed amount monthly', 'give one impulse 24 hours', 'slow down one day a week'],
      kwZh: ['行动', '现场'], kwEn: ['action', 'presence'],
      emotions: ['rolling_heat', 'clear_light'],
      goalBoost: ['move', 'meet', 'weekend', 'save', 'screen']
    },
    {
      code: 'ESFP', temp: 'SP', nameZh: '明亮的表演者', nameEn: 'The Entertainer',
      verdictZh: '你走到哪里，哪里就亮一点、暖一点。',
      verdictEn: 'Wherever you go gets a little brighter and warmer.',
      adjZh: ['明亮', '热情', '会享受'], adjEn: ['bright', 'lively', 'joyful'],
      descZh: '你天生会把气氛变好，也懂得享受眼前的快乐。人群让你发光，独处太久反而没电；你更在意真实的关系和此刻的感受，而不是冷冰冰的流程与长远算计。你不太爱规划，想到就去做，常凭一股明亮的热劲把普通的日子过得有声有色；把快乐分一点给明天，也是一种温柔。',
      descEn: 'You naturally lift the mood and know how to enjoy what’s in front of you. People make you shine and too much solitude drains you; real relationships and how this moment feels matter more than cold process or long-range arithmetic. You don’t plan much — think it, do it — and turn ordinary days vivid; saving a little joy for tomorrow is a gentle kind of wisdom.',
      strengthsZh: ['感染气氛', '真实表达', '享受当下'], strengthsEn: ['lifting the room', 'expressive honesty', 'savouring the moment'],
      blindZh: ['计划容易散', '容易受情绪影响', '不太存钱'], blindEn: ['plans that slip', 'swayed by moods', 'saving little'],
      adviceZh: ['每月固定存一笔钱', '每周留一天只做一件事', '把重要约定写进日历'], adviceEn: ['save a fixed amount monthly', 'one-thing-only day weekly', 'put promises on the calendar'],
      kwZh: ['明亮', '当下'], kwEn: ['brightness', 'now'],
      emotions: ['rolling_heat', 'bright_steady'],
      goalBoost: ['meet', 'weekend', 'move', 'save', 'family']
    }
  ];
  const TYPE_BY_CODE = {};
  TYPE_LIBRARY.forEach(t => { TYPE_BY_CODE[t.code] = t; });

  /* ── emotions (chosen by type + axis clarity + identity, never random) ── */
  const EMOTIONS = {
    quiet_stubborn: { zh: '安静的倔', en: 'Quietly Stubborn', descZh: '不声张，但心里有一条不肯退的线。', descEn: 'Unspoken, but there is a line inside you that will not move.' },
    bright_steady: { zh: '明亮的稳', en: 'Brightly Steady', descZh: '日子有秩序，心里有光。', descEn: 'Ordered days, with light inside.' },
    damp_numb: { zh: '潮湿的钝', en: 'Damp Numbness', descZh: '有点闷，有点累，情绪像没晒干的衣服。', descEn: 'A little stuffy, a little tired — feelings like clothes that never dried.' },
    rolling_heat: { zh: '起伏的热', en: 'Rolling Heat', descZh: '情绪来得明显，但你总有办法让它落回去。', descEn: 'Feelings arrive loudly — and you always find a way to bring them down.' },
    restrained_warm: { zh: '克制的暖', en: 'Restrained Warmth', descZh: '不常说，但把在意放在行动里。', descEn: 'Not often said, but care shows up in what you do.' },
    taut_string: { zh: '紧绷的弦', en: 'Taut String', descZh: '一直绷着，怕一松就散。', descEn: 'Strung tight, afraid that relaxing means falling apart.' },
    slow_aftertaste: { zh: '缓慢的回甘', en: 'Slow Aftertaste', descZh: '先苦后甜，很多滋味是后来才出来的。', descEn: 'Bitter first, sweet later — much of it only arrives afterward.' },
    clear_light: { zh: '清醒的轻', en: 'Clear Lightness', descZh: '想得明白，也放得下一点。', descEn: 'Clear-eyed, and able to set a little down.' }
  };
  const EMOTION_TENSE_PAIR = { clear_light: 'quiet_stubborn', bright_steady: 'taut_string', restrained_warm: 'rolling_heat', damp_numb: 'slow_aftertaste' };
  const EMOTION_CALM_PAIR = { taut_string: 'bright_steady', rolling_heat: 'clear_light', slow_aftertaste: 'damp_numb', quiet_stubborn: 'restrained_warm' };

  /* ── identity layer (-A / -T) ── */
  const IDENTITY_LAYER = {
    A: {
      zh: '笃定型', en: 'Assertive', adjZh: '从容', adjEn: 'steady',
      verdictZh: '你对自己的判断更有底气，遇事先稳住，再动手。',
      verdictEn: 'You trust your own judgment more: you steady yourself first, then act.',
      descZh: '你不太反复纠结已经做完的事，被批评后也恢复得快；这让你在压力里保持行动力，但偶尔会低估别人在意的小风险。',
      descEn: 'You rarely replay decisions already made, and you bounce back from criticism quickly; it keeps you moving under pressure, though you may sometimes underestimate risks others see.',
      strengthZh: '情绪回弹快', strengthEn: 'quick emotional recovery',
      blindZh: '容易低估风险', blindEn: 'may underestimate risk',
      adviceZh: '在拍板前，主动问一个人「你觉得哪里会出问题」', adviceEn: 'Before you commit, ask one person “where could this go wrong?”',
      kwZh: '笃定', kwEn: 'assured'
    },
    T: {
      zh: '敏锐型', en: 'Turbulent', adjZh: '敏锐', adjEn: 'attuned',
      verdictZh: '你对自己要求很高，常常复盘，也更容易被压力推着走。',
      verdictEn: 'You hold yourself to high standards, review often, and feel pressure more keenly.',
      descZh: '你很快能察觉哪里还不够好，也因此进步得快；只是这份高标准常让你在事后反复检查，需要练习把「够好」也算作完成。',
      descEn: 'You notice what could be better faster than most, which is why you improve quickly; the same standard can keep you checking long after something is done — practise counting “good enough” as finished.',
      strengthZh: '自我觉察细', strengthEn: 'sharp self-awareness',
      blindZh: '容易把弦绷太紧', blindEn: 'tends to stay wound too tight',
      adviceZh: '每天留 10 分钟，只记下今天「已经做完的」三件事', adviceEn: 'Spend ten minutes a day noting three things you already finished',
      kwZh: '自省', kwEn: 'reflective'
    }
  };

  /* ── third keyword from the clearest axis (or balanced) ── */
  const STRENGTH_KW = {
    mind: { left: L('向外', 'outward'), right: L('向内', 'inward') },
    energy: { left: L('落地', 'grounded'), right: L('联想', 'associative') },
    nature: { left: L('共情', 'empathetic'), right: L('判断', 'judging') },
    tactics: { left: L('收束', 'closing'), right: L('打开', 'open-ended') },
    identity: { left: L('笃定', 'assured'), right: L('自省', 'reflective') }
  };
  const BALANCED_KW = L('平衡', 'balanced');

  /* ── goals pool (18): fit and wording come from the five axes + type ── */
  function dimLine(ctx, key, lang) {
    const d = ctx.d[key];
    const pct = d.letter === d.right ? d.rightPct : d.leftPct;
    return lang === 'zh' ? `${d.dimName}偏向 ${d.letter}（${pct}%）` : `${d.dimNameEn} leans ${d.letter} (${pct}%)`;
  }
  const GOAL_POOL = [
    {
      id: 'sleep', cat: 'sleep', zh: '把入睡时间提前 30 分钟', en: 'Move bedtime 30 minutes earlier', dueZh: '每晚 · 连续 30 天', dueEn: 'nightly · 30 days',
      whyZh: (c) => `${dimLine(c, 'identity', 'zh')}——先把休息稳住`, whyEn: (c) => `${dimLine(c, 'identity', 'en')} — steady rest first`,
      fit: (c) => 3 + (c.d.identity.score >= 58 ? 3 : 0) + (c.d.tactics.score >= 58 ? 1 : 0)
    },
    {
      id: 'screen', cat: 'screen', zh: '每天留出 1 小时无屏幕时间', en: 'Keep one screen-free hour a day', dueZh: '每天', dueEn: 'daily',
      whyZh: (c) => `${dimLine(c, 'identity', 'zh')}——给脑子留一点空白`, whyEn: (c) => `${dimLine(c, 'identity', 'en')} — leave the mind some blank space`,
      fit: (c) => 3 + (c.d.energy.score >= 58 ? 2 : 0) + (c.d.identity.score >= 58 ? 2 : 0)
    },
    {
      id: 'move', cat: 'body', zh: '每周运动 2 次，每次 30 分钟', en: 'Exercise twice a week for 30 minutes', dueZh: '每周 2 次', dueEn: 'twice a week',
      whyZh: (c) => `${dimLine(c, 'mind', 'zh')}——用身体把电补回来`, whyEn: (c) => `${dimLine(c, 'mind', 'en')} — recharge through the body`,
      fit: (c) => 3 + (c.d.mind.score <= 42 ? 2 : 0) + (c.d.tactics.score <= 42 ? 1 : 0) + (c.d.identity.score >= 58 ? 1 : 0)
    },
    {
      id: 'meal', cat: 'body2', zh: '每周至少 3 天按时吃早饭', en: 'Eat breakfast on time at least 3 days a week', dueZh: '每周 3 天', dueEn: '3 days a week',
      whyZh: (c) => `${dimLine(c, 'energy', 'zh')}——先把具体的小事做好`, whyEn: (c) => `${dimLine(c, 'energy', 'en')} — get the concrete basics right`,
      fit: (c) => 3 + (c.d.energy.score <= 42 ? 2 : 0) + (c.d.tactics.score <= 42 ? 2 : 0)
    },
    {
      id: 'save', cat: 'money', zh: '每月固定存下一笔钱', en: 'Save a fixed amount every month', dueZh: '每月 1 次', dueEn: 'monthly',
      whyZh: (c) => `${dimLine(c, 'tactics', 'zh')}——用一点确定感换安心`, whyEn: (c) => `${dimLine(c, 'tactics', 'en')} — a little certainty buys peace of mind`,
      fit: (c) => 3 + (c.d.energy.score <= 42 ? 2 : 0) + (c.d.tactics.score <= 42 ? 2 : 0)
    },
    {
      id: 'meet', cat: 'social', zh: '每月和重要的人线下见一次', en: 'See someone important in person once a month', dueZh: '每月 1 次', dueEn: 'once a month',
      whyZh: (c) => `${dimLine(c, 'mind', 'zh')}——把关系放回线下`, whyEn: (c) => `${dimLine(c, 'mind', 'en')} — bring relationships back offline`,
      fit: (c) => 3 + (c.d.mind.score >= 58 ? 2 : 0) + (c.d.nature.score <= 42 ? 1 : 0)
    },
    {
      id: 'mood', cat: 'mood', zh: '情绪起伏时，先写下发生了什么', en: 'When moods swing, write down what happened first', dueZh: '每次 · 持续 4 周', dueEn: 'each time · 4 weeks',
      whyZh: (c) => `${dimLine(c, 'identity', 'zh')}——把感受写清楚再处理`, whyEn: (c) => `${dimLine(c, 'identity', 'en')} — name the feeling before fixing it`,
      fit: (c) => 3 + (c.d.identity.score >= 58 ? 2 : 0) + (c.d.nature.score <= 42 ? 2 : 0)
    },
    {
      id: 'boundary', cat: 'courage', zh: '对一件不想做的事当面说「不」', en: 'Say no once, face to face', dueZh: '至少 1 次', dueEn: 'at least once',
      whyZh: (c) => `${dimLine(c, 'nature', 'zh')}——先照顾好自己的边界`, whyEn: (c) => `${dimLine(c, 'nature', 'en')} — protect your own boundary first`,
      fit: (c) => 3 + (c.d.nature.score <= 42 ? 3 : 0) + (c.d.mind.score >= 58 ? 1 : 0)
    },
    {
      id: 'finish', cat: 'work', zh: '把一件拖了很久的事收尾', en: 'Finish one long-delayed thing', dueZh: '3 月底前', dueEn: 'by end of March',
      whyZh: (c) => `${dimLine(c, 'tactics', 'zh')}——用一次收尾换轻松`, whyEn: (c) => `${dimLine(c, 'tactics', 'en')} — one clean finish for some relief`,
      fit: (c) => 3 + (c.d.tactics.score >= 58 ? 3 : 0) + (c.d.identity.score >= 58 ? 1 : 0)
    },
    {
      id: 'commute', cat: 'input', zh: '通勤路上听完 3 本书 / 3 期播客', en: 'Finish three books or podcasts on your commute', dueZh: '3 个月', dueEn: 'in 3 months',
      whyZh: (c) => `${dimLine(c, 'energy', 'zh')}——给输入换一种来源`, whyEn: (c) => `${dimLine(c, 'energy', 'en')} — change where ideas come from`,
      fit: (c) => 3 + (c.d.energy.score >= 58 ? 2 : 0) + (c.d.mind.score >= 58 ? 1 : 0)
    },
    {
      id: 'weekend', cat: 'explore', zh: '每月去一个没去过的地方', en: 'Visit one new place every month', dueZh: '每月 1 次', dueEn: 'monthly',
      whyZh: (c) => `${dimLine(c, 'tactics', 'zh')}——给日子留一点新鲜`, whyEn: (c) => `${dimLine(c, 'tactics', 'en')} — keep a little novelty in the calendar`,
      fit: (c) => 3 + (c.d.energy.score >= 58 ? 2 : 0) + (c.d.tactics.score >= 58 ? 2 : 0)
    },
    {
      id: 'family', cat: 'family', zh: '每两周认真陪家人吃一顿饭', en: 'Have a proper meal with family every two weeks', dueZh: '每两周 1 次', dueEn: 'every two weeks',
      whyZh: (c) => `${dimLine(c, 'nature', 'zh')}——把在意的人放进日程`, whyEn: (c) => `${dimLine(c, 'nature', 'en')} — put the people you care about on the calendar`,
      fit: (c) => 3 + (c.d.nature.score <= 42 ? 2 : 0) + (c.d.mind.score <= 42 ? 1 : 0)
    },
    {
      id: 'rest', cat: 'rest', zh: '每月留一天完全不安排', en: 'Keep one completely unscheduled day a month', dueZh: '每月 1 天', dueEn: 'one day a month',
      whyZh: (c) => `${dimLine(c, 'identity', 'zh')}——先松一松绷着的弦`, whyEn: (c) => `${dimLine(c, 'identity', 'en')} — loosen the string a little`,
      fit: (c) => 3 + (c.d.identity.score >= 58 ? 3 : 0) + (c.d.tactics.score <= 42 ? 1 : 0)
    },
    {
      id: 'learn', cat: 'learning', zh: '用 8 周学会一项能用的新技能', en: 'Learn one useful skill in eight weeks', dueZh: '8 周', dueEn: '8 weeks',
      whyZh: (c) => `${dimLine(c, 'energy', 'zh')}——把好奇落成一项本事`, whyEn: (c) => `${dimLine(c, 'energy', 'en')} — turn curiosity into a usable skill`,
      fit: (c) => 3 + (c.d.energy.score >= 58 ? 2 : 0) + (c.d.tactics.score >= 58 ? 1 : 0)
    },
    {
      id: 'tidy', cat: 'home', zh: '每周花 20 分钟收拾房间', en: 'Spend 20 minutes tidying each week', dueZh: '每周 1 次', dueEn: 'weekly',
      whyZh: (c) => `${dimLine(c, 'tactics', 'zh')}——让环境先替你稳住`, whyEn: (c) => `${dimLine(c, 'tactics', 'en')} — let your space steady you first`,
      fit: (c) => 3 + (c.d.tactics.score <= 42 ? 2 : 0) + (c.d.energy.score <= 42 ? 1 : 0)
    },
    {
      id: 'sun', cat: 'body3', zh: '每天出门走 20 分钟，晒到太阳', en: 'Walk outside for 20 minutes in daylight', dueZh: '每天', dueEn: 'daily',
      whyZh: (c) => `${dimLine(c, 'mind', 'zh')}——用一点户外时间回血`, whyEn: (c) => `${dimLine(c, 'mind', 'en')} — a little daylight to recharge`,
      fit: (c) => 3 + (c.d.mind.score >= 58 ? 1 : 0) + (c.d.tactics.score >= 58 ? 1 : 0) + (c.d.identity.score >= 58 ? 1 : 0)
    },
    {
      id: 'ask', cat: 'mood2', zh: '需要时，主动向一个人求助', en: 'Ask one person for help when you need it', dueZh: '至少 2 次', dueEn: 'at least twice',
      whyZh: (c) => `${dimLine(c, 'mind', 'zh')}——不必一个人扛完`, whyEn: (c) => `${dimLine(c, 'mind', 'en')} — you don’t have to carry it alone`,
      fit: (c) => 3 + (c.d.mind.score >= 58 ? 2 : 0) + (c.d.nature.score <= 42 ? 1 : 0)
    },
    {
      id: 'read', cat: 'input2', zh: '每月读完一本想读的书', en: 'Read one book you actually want each month', dueZh: '每月 1 本', dueEn: 'one a month',
      whyZh: (c) => `${dimLine(c, 'energy', 'zh')}——给想法多一点深度`, whyEn: (c) => `${dimLine(c, 'energy', 'en')} — give your ideas more depth`,
      fit: (c) => 3 + (c.d.energy.score >= 58 ? 1 : 0) + (c.d.mind.score >= 58 ? 1 : 0) + (c.d.tactics.score <= 42 ? 1 : 0)
    }
  ];

  function recommendGoals(answers, tier) {
    const t = D.tierQuestions[tier] ? tier : 'normal';
    const dims = computeDims(answers, t);
    const dm = dimsMap(dims);
    const code4 = dims.slice(0, 4).map(d => d.letter).join('');
    const type = TYPE_BY_CODE[code4] || TYPE_LIBRARY[0];
    const ctx = { d: dm, dims, code4, type };
    const scored = GOAL_POOL.map((g, i) => ({ g, i, s: g.fit(ctx) + (type.goalBoost.includes(g.id) ? 5 : 0) }));
    scored.sort((x, y) => y.s - x.s || x.i - y.i);
    const picked = [], usedCat = new Set();
    for (const item of scored) {
      if (picked.length >= 6) break;
      if (usedCat.has(item.g.cat)) continue;
      picked.push(item.g); usedCat.add(item.g.cat);
    }
    for (const item of scored) {
      if (picked.length >= 6) break;
      if (!picked.includes(item.g)) picked.push(item.g);
    }
    return picked.map(g => ({
      id: g.id,
      text: L(g.zh, g.en),
      due: L(g.dueZh, g.dueEn),
      why: L(g.whyZh(ctx), g.whyEn(ctx)),
      whyType: L(`与「${type.nameZh}」的 2027 建议同向`, `aligned with the 2027 advice for ${type.nameEn}`)
    }));
  }

  /* ── derive ─────────────────────────── */
  function derive(state) {
    const lang = state.lang === 'en' ? 'en' : 'zh';
    const a = state.answers || {};
    const tier = D.tierQuestions[state.tier] ? state.tier : 'normal';
    const seed = (state.seed >>> 0) || 20261231;

    // 1) five axes + 15 sub-facets — deterministic from answers
    const dimsRaw = computeDims(a, tier);
    const dmRaw = dimsMap(dimsRaw);
    const code4 = dimsRaw.slice(0, 4).map(d => d.letter).join('');
    const idLetter = dmRaw.identity.letter;
    const code = `${code4}-${idLetter}`;
    const type = TYPE_BY_CODE[code4] || TYPE_LIBRARY[0];
    const temp = TEMPERAMENTS[type.temp];
    const idLayer = IDENTITY_LAYER[idLetter];

    const dims = dimsRaw.map(d => {
      const leftName = lang === 'zh' ? d.leftName : d.enLeftName;
      const rightName = lang === 'zh' ? d.rightName : d.enRightName;
      const dimName = lang === 'zh' ? d.dimName : d.dimNameEn;
      return {
        key: d.key, left: d.left, right: d.right, leftName, rightName, dimName,
        leftLabel: `${d.left} · ${leftName}`, rightLabel: `${d.right} · ${rightName}`,
        score: d.score, leftPct: d.leftPct, rightPct: d.rightPct,
        letter: d.letter, swing: d.swing, intensity: d.intensity, strength: d.strength, n: d.n,
        facets: d.facets.map(f => ({
          key: f.key, name: lang === 'zh' ? f.name : f.nameEn,
          leftName: lang === 'zh' ? f.leftName : f.enLeftName,
          rightName: lang === 'zh' ? f.rightName : f.enRightName,
          score: f.score, leftPct: f.leftPct, rightPct: f.rightPct,
          letter: f.letter, swing: f.swing, strength: f.strength, intensity: f.intensity, n: f.n, pushes: f.pushes
        }))
      };
    });
    const dimsByKey = dimsMap(dims);

    const typeVerdict = lang === 'zh' ? type.verdictZh : type.verdictEn;
    const typeName = lang === 'zh' ? type.nameZh : type.nameEn;
    const typeDesc = lang === 'zh' ? type.descZh : type.descEn;
    const identityName = lang === 'zh' ? idLayer.zh : idLayer.en;
    const identityVerdict = lang === 'zh' ? idLayer.verdictZh : idLayer.verdictEn;
    const identityDesc = lang === 'zh' ? idLayer.descZh : idLayer.descEn;
    const identityAdj = lang === 'zh' ? idLayer.adjZh : idLayer.adjEn;

    // 2) adjectives / strengths / blind spots / advice — type + identity
    const baseAdj = lang === 'zh' ? type.adjZh : type.adjEn;
    const adjectives = [identityAdj].concat(baseAdj.slice(0, 2));
    const strengths = (lang === 'zh' ? type.strengthsZh : type.strengthsEn).concat([lang === 'zh' ? idLayer.strengthZh : idLayer.strengthEn]);
    const blindspots = (lang === 'zh' ? type.blindZh : type.blindEn).concat([lang === 'zh' ? idLayer.blindZh : idLayer.blindEn]);
    const advice = (lang === 'zh' ? type.adviceZh : type.adviceEn).concat([lang === 'zh' ? idLayer.adviceZh : idLayer.adviceEn]);

    // 3) emotion — type + core axis clarity + identity strength
    const coreClarity = dimsRaw.slice(0, 4).reduce((s, d) => s + d.strength, 0) / 4;
    let emoId = type.emotions[coreClarity >= 16 ? 0 : 1] || type.emotions[0];
    const idStrength = dmRaw.identity.strength;
    if (idLetter === 'T' && idStrength >= 12 && EMOTION_TENSE_PAIR[emoId]) emoId = EMOTION_TENSE_PAIR[emoId];
    else if (idLetter === 'A' && idStrength >= 16 && EMOTION_CALM_PAIR[emoId]) emoId = EMOTION_CALM_PAIR[emoId];
    const emo = EMOTIONS[emoId] || EMOTIONS.clear_light;

    // 4) keywords — two from the type + one from the strongest axis (or balanced)
    const strongest = dimsRaw.slice().sort((x, y) => y.strength - x.strength || DIM_KEYS.indexOf(x.key) - DIM_KEYS.indexOf(y.key))[0];
    let strengthKw = BALANCED_KW[lang];
    if (strongest && strongest.strength > SWING_BAND) {
      strengthKw = STRENGTH_KW[strongest.key][strongest.score >= 50 ? 'right' : 'left'][lang];
    }
    const keywords = [];
    (lang === 'zh' ? type.kwZh : type.kwEn).concat([strengthKw]).forEach(k => {
      if (k && !keywords.includes(k)) keywords.push(k);
    });

    // 5) swing note
    const swingDims = dims.filter(d => d.swing);
    const pctOf = d => d.letter === d.right ? d.rightPct : d.leftPct;
    const swingNote = swingDims.length
      ? (lang === 'zh'
        ? `摇摆提示：${swingDims.map(d => `${d.left}/${d.right}（${d.letter} ${pctOf(d)}%）`).join('、')}靠近中线，按略偏一侧计入代号，不必把自己钉死在一侧。`
        : `Swing note: ${swingDims.map(d => `${d.left}/${d.right} (${d.letter} ${pctOf(d)}%)`).join(', ')} sits near the midline and is counted by its slight lean — don’t nail yourself to one side.`)
      : (lang === 'zh' ? '五个维度都离中线较远，类型指向清晰。' : 'All five axes sit well away from the midline — the type points clearly.');

    // 6) per-axis evidence — which statements pushed each axis
    const rowsAll = answeredFor(a, tier);
    const dimEvidence = {};
    dims.forEach(d => {
      const rows = rowsAll.filter(r => r.q.dim === d.key).map(r => {
        const dir = r.signed > 0 ? d.right : d.left;
        const fm = d.facets.find(f => f.key === r.q.facet);
        return {
          qid: r.q.id, qno: D.questions.indexOf(r.q) + 1,
          statement: r.q.text[lang],
          answer: r.v,
          answerLabel: scaleLabel(r.v, lang),
          signed: r.signed, dir,
          facetKey: r.q.facet,
          facetName: fm ? fm.name : '',
          dirLabel: lang === 'zh' ? `推向 ${dir}（${r.signed > 0 ? '+' : ''}${r.signed}）` : `pushes ${dir} (${r.signed > 0 ? '+' : ''}${r.signed})`
        };
      }).sort((x, y) => Math.abs(y.signed) - Math.abs(x.signed) || x.qno - y.qno);
      dimEvidence[d.key] = rows;
    });

    // 7) which sub-facets pushed each axis to its side
    const facetPctOf = (dim, f) => f.letter === dim.right ? f.rightPct : f.leftPct;
    dims.forEach(d => {
      const pushers = d.facets.filter(f => f.pushes).sort((x, y) => y.strength - x.strength);
      d.pushers = pushers.map(f => lang === 'zh' ? `${f.name}（${f.letter} ${facetPctOf(d, f)}%）` : `${f.name} (${f.letter} ${facetPctOf(d, f)}%)`);
      d.pusherLine = pushers.length
        ? (lang === 'zh' ? `推向 ${d.letter} 的子面向：${d.pushers.join('、')}` : `Sub-facets pushing ${d.letter}: ${d.pushers.join(', ')}`)
        : (lang === 'zh' ? '这一维的子面向都靠近中线，没有明显推手。' : 'All sub-facets sit near the midline — no clear pusher.');
    });

    // 8) long verdict — type verdict + identity + top two axes + strongest sub-facet
    const sorted = dimsRaw.slice().sort((x, y) => y.strength - x.strength || DIM_KEYS.indexOf(x.key) - DIM_KEYS.indexOf(y.key));
    const top1 = dimsByKey[sorted[0].key], top2 = dimsByKey[sorted[1].key];
    const topFacet = top1.facets.slice().sort((x, y) => y.strength - x.strength)[0];
    const topFacetName = topFacet ? topFacet.name : '';
    const facetPct = topFacet ? facetPctOf(top1, topFacet) : 0;
    const verdict = lang === 'zh'
      ? `${identityVerdict}五维里，${top1.dimName}最偏向 ${top1.letter}（${pctOf(top1)}%${top1.swing ? '，摇摆' : ''}），其中「${topFacetName}」最明显（${facetPct}%）；其次是${top2.dimName}偏向 ${top2.letter}（${pctOf(top2)}%${top2.swing ? '，摇摆' : ''}）。`
      : `${identityVerdict} Across the five axes, ${top1.dimName.toLowerCase()} leans furthest toward ${top1.letter} (${pctOf(top1)}%${top1.swing ? ', swing' : ''}), with “${topFacetName}” the clearest sub-facet (${facetPct}%); next comes ${top2.dimName.toLowerCase()} toward ${top2.letter} (${pctOf(top2)}%${top2.swing ? ', swing' : ''}).`;

    // 9) goals — type + axis driven, deterministic 6 + selected ids
    const rec = recommendGoals(a, tier);
    const selectedIds = Array.isArray(state.goalIds) ? state.goalIds.filter(id => GOAL_POOL.some(g => g.id === id)).slice(0, 3) : [];
    const goalsRecommended = rec.map(g => ({
      id: g.id,
      text: g.text[lang],
      due: g.due[lang],
      why: g.why[lang],
      whyType: g.whyType[lang],
      selected: selectedIds.includes(g.id)
    }));
    const selectedGoals = selectedIds.map(id => {
      const g = GOAL_POOL.find(x => x.id === id);
      return g ? { id: g.id, text: lang === 'zh' ? g.zh : g.en, due: lang === 'zh' ? g.dueZh : g.dueEn } : null;
    }).filter(Boolean);

    return {
      lang, seed, seedCode: seedCode(seed), tier,
      code, code4, typeName, typeNameZh: type.nameZh, typeNameEn: type.nameEn,
      identityLetter: idLetter, identityName, identityDesc, identityVerdict, identityAdj,
      temperament: type.temp,
      temperamentName: lang === 'zh' ? temp.zh : temp.en,
      temperamentDesc: lang === 'zh' ? temp.descZh : temp.descEn,
      type: {
        code, code4, name: typeName, nameZh: type.nameZh, nameEn: type.nameEn,
        temperament: type.temp,
        temperamentName: lang === 'zh' ? temp.zh : temp.en,
        temperamentDesc: lang === 'zh' ? temp.descZh : temp.descEn,
        identityName, identityDesc, identityVerdict,
        verdict: typeVerdict, desc: typeDesc,
        adjectives, strengths, blindspots, advice, keywords,
        allowedStyles: temp.styles.slice(), allowedPalettes: temp.palettes.slice()
      },
      dims, dimsByKey, dimEvidence,
      swingKeys: swingDims.map(d => d.key), swingNote,
      adjective: adjectives[0], adjectives,
      emotion: { id: emoId, name: lang === 'zh' ? emo.zh : emo.en, nameZh: emo.zh, nameEn: emo.en, desc: lang === 'zh' ? emo.descZh : emo.descEn },
      keywords, typeVerdict, identityVerdict, verdict,
      goalsRecommended, goals: selectedGoals
    };
  }

  function goalInfo(id, lang) {
    const g = GOAL_POOL.find(x => x.id === id);
    if (!g) return null;
    const l = lang === 'en' ? 'en' : 'zh';
    return { id: g.id, text: l === 'zh' ? g.zh : g.en, due: l === 'zh' ? g.dueZh : g.dueEn, why: '', whyType: '' };
  }

  window.YP_RULES = {
    derive, recommendGoals, computeDims, goalInfo, findQ, scaleLabel,
    TYPE_LIBRARY, TEMPERAMENTS, IDENTITY_LAYER, DIM_KEYS
  };
})();
