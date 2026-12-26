/* 岁页 YEARPAGE · zero-dependency .docx writer (Office Open XML in a stored ZIP) */
(function () {
  const MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  function xmlEsc(s) {
    return String(s == null ? '' : s)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  const sz = (pt) => Math.round(pt * 2);

  function run(text, o = {}) {
    const rPr = [];
    if (o.font || o.eastAsia) rPr.push(`<w:rFonts w:ascii="${o.font || 'Calibri'}" w:hAnsi="${o.font || 'Calibri'}" w:eastAsia="${o.eastAsia || 'Microsoft YaHei'}" w:cs="${o.font || 'Calibri'}"/>`);
    if (o.bold) rPr.push('<w:b/><w:bCs/>');
    if (o.italic) rPr.push('<w:i/><w:iCs/>');
    if (o.color) rPr.push(`<w:color w:val="${o.color}"/>`);
    if (o.spacing) rPr.push(`<w:spacing w:val="${o.spacing}"/>`);
    if (o.size) rPr.push(`<w:sz w:val="${sz(o.size)}"/><w:szCs w:val="${sz(o.size)}"/>`);
    if (o.underline) rPr.push('<w:u w:val="single"/>');
    return `<w:r>${rPr.length ? `<w:rPr>${rPr.join('')}</w:rPr>` : ''}<w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`;
  }
  function para(inner, o = {}) {
    const pPr = [];
    if (o.keepNext) pPr.push('<w:keepNext/>');
    if (o.border) pPr.push(o.border);
    if (o.shd) pPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`);
    if (o.spacing) pPr.push(`<w:spacing w:before="${o.before || 0}" w:after="${o.after || 0}" w:line="${o.line || 300}" w:lineRule="auto"/>`);
    if (o.ind != null || o.right != null) pPr.push(`<w:ind w:left="${o.ind || 0}" w:right="${o.right || 0}"/>`);
    if (o.align) pPr.push(`<w:jc w:val="${o.align}"/>`);
    return `<w:p>${pPr.length ? `<w:pPr>${pPr.join('')}</w:pPr>` : ''}${inner}</w:p>`;
  }
  const bottomRule = (color = 'D7CCB6', szv = 6) => `<w:pBdr><w:bottom w:val="single" w:sz="${szv}" w:space="6" w:color="${color}"/></w:pBdr>`;
  const leftRule = (color = 'D85532', szv = 18) => `<w:pBdr><w:left w:val="single" w:sz="${szv}" w:space="10" w:color="${color}"/></w:pBdr>`;

  function sectionTitle(num, text) {
    return para(
      run(num + '   ', { size: 10, bold: true, color: 'A5472F', spacing: 20 }) + run(text, { size: 11.5, bold: true, color: '20241F', spacing: 24, eastAsia: 'Microsoft YaHei' }),
      { before: 380, after: 150, line: 260, keepNext: true, border: bottomRule('20241F', 8) }
    );
  }

  function table(rows, widths, opts = {}) {
    const total = widths.reduce((a, b) => a + b, 0);
    const borderColor = opts.borderColor || 'D7CCB6';
    const borders = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="${borderColor}"/>`).join('');
    const trs = rows.map(r => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${r.map((cell, i) => {
      const shade = opts.shade && opts.shade[i] ? `<w:shd w:val="clear" w:color="auto" w:fill="${opts.shade[i]}"/>` : '';
      return `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/>${shade}<w:tcMar><w:top w:w="120" w:type="dxa"/><w:left w:w="150" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar></w:tcPr>${cell}</w:tc>`;
    }).join('')}</w:tr>`).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${trs}</w:tbl>`;
  }

  function buildDocument(model) {
    const zh = model.lang !== 'en';
    const T = {
      kicker: zh ? '岁页 YEARPAGE · 2026 年度类型报告' : 'YEARPAGE · THE 2026 TYPE REPORT',
      title: zh ? `2026 年，你是 ${model.code} 型「${model.typeName}」` : `In 2026, you were ${model.code} — ${model.typeName}`,
      name: zh ? '姓名' : 'Name', no: zh ? '海报编号' : 'Poster no.', style: zh ? '版式' : 'Layout',
      length: zh ? '题量' : 'Length', date: zh ? '生成日期' : 'Date',
      temperament: zh ? '气质组' : 'Temperament', emotion: zh ? '情绪底色' : 'Mood',
      identity: zh ? '身份节奏' : 'Identity', typeCode: zh ? '类型代号' : 'Type code',
      overview: zh ? '类型概览' : 'OVERVIEW',
      dims: zh ? '五维行为倾向' : 'FIVE AXIS SCORES',
      dimsLead: zh ? '参考 16Personalities 五维框架的自评量表（非官方，非 NERIS®）。每维是 0–100 的连续分值；靠近 50 标为「摇摆」，按略偏一侧计入代号。' : 'A five-axis self-report inspired by the 16Personalities framework (not official, not NERIS®). Each axis is a continuous 0–100 score; near 50 is marked “swing” and counted by its slight lean.',
      facets: zh ? '子面向明细' : 'SUB-FACETS',
      facetsLead: zh ? '每维拆成 3 个子面向，共 15 个；标注「推向」的是把你推到这个落点的子面向。' : 'Each axis splits into three sub-facets (15 in total); those marked “pushes” are what moved the axis to its side.',
      evidence: zh ? '每维作答证据' : 'ANSWER EVIDENCE PER AXIS',
      evidenceLead: zh ? '列出每一维的全部作答；「推向」后为该项权重（正数推向右极，负数推向左极）。' : 'Every answer behind each axis; the number after “pushes” is the weight (positive = right pole, negative = left pole).',
      strengths: zh ? '你的优势' : 'YOUR STRENGTHS',
      blind: zh ? '容易卡住的地方' : 'WHERE YOU GET STUCK',
      advice: zh ? '给 2027 的具体建议' : 'CONCRETE ADVICE FOR 2027',
      goals: zh ? '2027 目标' : 'GOALS FOR 2027',
      answers: zh ? '全部作答' : 'ALL ANSWERS',
      keywords: zh ? '年度关键词' : 'KEYWORDS',
      adjectives: zh ? '由类型决定的形容词' : 'TYPE-DRIVEN ADJECTIVES',
      dimCol: zh ? '维度' : 'AXIS', leftCol: zh ? '左极' : 'LEFT POLE', rightCol: zh ? '右极' : 'RIGHT POLE',
      landCol: zh ? '落点' : 'LANDS ON', bandCol: zh ? '强度' : 'BAND',
      facetCol: zh ? '子面向' : 'SUB-FACET', facetsCol: zh ? '两端' : 'POLES',
      qCol: zh ? '陈述' : 'STATEMENT', choiceCol: zh ? '你的选择' : 'YOUR ANSWER', pushCol: zh ? '推导' : 'PUSHES', facetCol2: zh ? '子面向' : 'SUB-FACET',
      clear: zh ? '明显' : 'CLEAR', lean: zh ? '偏向' : 'LEANS', swing: zh ? '摇摆' : 'SWING',
      noEvidence: zh ? '这一档没有落到该维度的题目。' : 'No question in this length feeds this axis.',
      goalDue: zh ? '频率 / 衡量：' : 'Cadence / measure: ',
      emptyGoal: zh ? '（未选目标）' : '(no goals picked)',
      footer: zh ? '岁页 YEARPAGE · 2026 年度类型报告 · 参考 16Personalities 五维框架的自评量表（非官方）· 本文件由浏览器在本机生成，答案未上传服务器。' : 'Yearpage · The 2026 Type Report · A five-axis self-report inspired by the 16Personalities framework (not official) · Generated in your browser; answers were never uploaded.'
    };
    const bandName = (d) => d.swing ? T.swing : (d.intensity === 'clear' ? T.clear : T.lean);

    const blocks = [];
    // masthead
    blocks.push(para(run(T.kicker, { size: 8.5, bold: true, color: '6C6A5F', spacing: 40 }), { after: 120, line: 240 }));
    blocks.push(para(run(T.title, { size: 23, bold: true, color: '20241F', font: 'Georgia', eastAsia: 'Songti SC' }), { after: 80, line: 300 }));
    blocks.push(para(
      run(`${T.typeCode} `, { size: 9, bold: true, color: '6C6A5F', spacing: 16 }) + run(model.code || '', { size: 12, bold: true, color: 'A5472F' }) +
      run('    ·    ', { size: 10, color: '6C6A5F' }) +
      run(`${T.temperament} `, { size: 9, bold: true, color: '6C6A5F', spacing: 16 }) + run(model.temperamentName || '', { size: 11, bold: true, color: 'A5472F' }) +
      run('    ·    ', { size: 10, color: '6C6A5F' }) +
      run(`${T.identity} `, { size: 9, bold: true, color: '6C6A5F', spacing: 16 }) + run(model.identityName || '', { size: 11, bold: true, color: 'A5472F' }) +
      run('    ·    ', { size: 10, color: '6C6A5F' }) +
      run(`${T.emotion} `, { size: 9, bold: true, color: '6C6A5F', spacing: 16 }) + run(model.emotionName || '', { size: 11, bold: true, color: 'A5472F' }),
      { after: 120, line: 280 }
    ));
    const metaParts = [
      `${T.name} ${model.name}`,
      `${T.no} NO.${model.seedCode}`,
      `${T.style} ${model.styleName}`,
      `${T.length} ${model.tierLabel}`,
      `${T.date} ${model.dateText}`
    ];
    blocks.push(para(run(metaParts.join('   ·   '), { size: 9, color: '6C6A5F' }), { after: 240, line: 260, border: bottomRule('20241F', 8) }));

    // 01 overview
    blocks.push(sectionTitle('01', T.overview));
    blocks.push(para(run(model.typeVerdict || '', { size: 15, bold: true, color: '20241F', font: 'Georgia', eastAsia: 'Songti SC' }), { shd: 'F8F4EA', ind: 220, right: 120, border: leftRule('A5472F', 18), after: 140, line: 360 }));
    blocks.push(para(run(model.verdict || '', { size: 10.5, color: '20241F' }), { after: 140, line: 340 }));
    if (model.desc) blocks.push(para(run(model.desc, { size: 10.5, color: '363C36' }), { after: 140, line: 340 }));
    if (model.identityDesc) blocks.push(para(run(`${T.identity} · ${model.identityName}  —  ${model.identityDesc}`, { size: 9.5, color: '6C6A5F' }), { after: 140, line: 290 }));
    const kwLine = [];
    if (model.adjectives && model.adjectives.length) {
      kwLine.push(run(T.adjectives + '  ', { size: 9, bold: true, color: '6C6A5F', spacing: 20 }));
      kwLine.push(run(model.adjectives.join(' · '), { size: 10.5, bold: true, color: 'A5472F' }));
      kwLine.push(run('        ', { size: 10 }));
    }
    if (model.keywords && model.keywords.length) {
      kwLine.push(run(T.keywords + '  ', { size: 9, bold: true, color: '6C6A5F', spacing: 20 }));
      kwLine.push(run(model.keywords.join(' · '), { size: 10.5, bold: true, color: '20241F' }));
    }
    blocks.push(para(kwLine.join(''), { after: 100, line: 300 }));
    if (model.emotionDesc) {
      blocks.push(para(run(`${T.emotion}：${model.emotionName} — ${model.emotionDesc}`, { size: 9.5, color: '6C6A5F' }), { after: 120, line: 280 }));
    }

    // 02 five axes
    blocks.push(sectionTitle('02', T.dims));
    blocks.push(para(run(T.dimsLead, { size: 9, color: '6C6A5F', italic: true }), { after: 100, line: 260 }));
    const headRow = [T.dimCol, T.leftCol, T.rightCol, T.landCol, T.bandCol].map(h => para(run(h, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }));
    const dimRows = [headRow].concat((model.dims || []).map(d => [
      para(run(d.dimName, { size: 10, bold: true, color: '20241F' }), { after: 0, line: 280 }),
      para(run(`${d.left} · ${d.leftName}  ${d.leftPct}%`, { size: 9.5, color: d.letter === d.left ? '20241F' : '6C6A5F' }), { after: 0, line: 280 }),
      para(run(`${d.right} · ${d.rightName}  ${d.rightPct}%`, { size: 9.5, color: d.letter === d.right ? '20241F' : '6C6A5F' }), { after: 0, line: 280 }),
      para(run(d.letter, { size: 12, bold: true, color: 'A5472F' }), { after: 0, line: 280 }),
      para(run(bandName(d), { size: 9.5, bold: !!d.swing, color: d.swing ? 'A5472F' : '20241F' }), { after: 0, line: 280 })
    ]));
    blocks.push(table(dimRows, [2500, 2600, 2600, 950, 950], { borderColor: 'D5CCBB', shade: ['F8F4EA', 'F8F4EA', 'F8F4EA', 'F8F4EA', 'F8F4EA'] }));
    blocks.push(para(run('', { size: 4 }), { after: 0, line: 120 }));

    // 03 sub-facets
    blocks.push(sectionTitle('03', T.facets));
    blocks.push(para(run(T.facetsLead, { size: 9, color: '6C6A5F', italic: true }), { after: 100, line: 260 }));
    (model.dims || []).forEach(d => {
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      blocks.push(para(
        run(`${d.left}/${d.right}  `, { size: 10.5, bold: true, color: 'A5472F' }) + run(d.dimName, { size: 10, bold: true, color: '20241F' }) + run(`  →  ${d.letter} ${landPct}%${d.swing ? ' · ' + T.swing : ''}`, { size: 9.5, color: '6C6A5F' }),
        { before: 140, after: 60, line: 280, keepNext: true }
      ));
      const frows = [[
        para(run(T.facetCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.facetsCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.landCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.bandCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 })
      ]].concat((d.facets || []).map(f => {
        const fpct = f.letter === d.right ? f.rightPct : f.leftPct;
        return [
          para(run(f.name + (f.pushes ? '  ●' : ''), { size: 9.5, bold: !!f.pushes, color: f.pushes ? 'A5472F' : '20241F' }), { after: 0, line: 270 }),
          para(run(`${f.leftName} / ${f.rightName}`, { size: 9, color: '6C6A5F' }), { after: 0, line: 270 }),
          para(run(`${f.letter} ${fpct}%`, { size: 9.5, bold: true, color: f.pushes ? 'A5472F' : '20241F' }), { after: 0, line: 270 }),
          para(run(f.swing ? T.swing : (f.strength >= 20 ? T.clear : T.lean), { size: 9, color: f.swing ? 'A5472F' : '6C6A5F' }), { after: 0, line: 270 })
        ];
      }));
      blocks.push(table(frows, [3000, 3300, 1700, 1600], { borderColor: 'D5CCBB', shade: ['F8F4EA', 'F8F4EA', 'F8F4EA', 'F8F4EA'] }));
      blocks.push(para(run(d.pusherLine || '', { size: 9, color: '6C6A5F' }), { before: 60, after: 60, line: 260 }));
      blocks.push(para(run('', { size: 4 }), { after: 0, line: 80 }));
    });

    // 04 evidence
    blocks.push(sectionTitle('04', T.evidence));
    blocks.push(para(run(T.evidenceLead, { size: 9, color: '6C6A5F', italic: true }), { after: 100, line: 260 }));
    (model.dims || []).forEach(d => {
      const rows = (model.dimEvidence && model.dimEvidence[d.key]) || [];
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      blocks.push(para(
        run(`${d.left}/${d.right}  `, { size: 10.5, bold: true, color: 'A5472F' }) + run(d.dimName, { size: 10, bold: true, color: '20241F' }) + run(`  →  ${d.letter} ${landPct}%${d.swing ? ' · ' + T.swing : ''}`, { size: 9.5, color: '6C6A5F' }),
        { before: 140, after: 60, line: 280, keepNext: true }
      ));
      if (!rows.length) {
        blocks.push(para(run(T.noEvidence, { size: 9.5, color: '6C6A5F', italic: true }), { after: 80, line: 260 }));
        return;
      }
      const evRows = [[
        para(run(T.qCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.choiceCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.facetCol2, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 }),
        para(run(T.pushCol, { size: 8, bold: true, color: '6C6A5F', spacing: 20 }), { after: 0, line: 240 })
      ]].concat(rows.map(r => [
        para(run(r.statement, { size: 9.5, color: '363C36' }), { after: 0, line: 270 }),
        para(run(r.answerLabel, { size: 9.5, bold: true, color: '20241F' }), { after: 0, line: 270 }),
        para(run(r.facetName, { size: 9, color: '6C6A5F' }), { after: 0, line: 270 }),
        para(run(r.dirLabel, { size: 9.5, bold: true, color: 'A5472F' }), { after: 0, line: 270 })
      ]));
      blocks.push(table(evRows, [4400, 1900, 1700, 1600], { borderColor: 'D5CCBB', shade: ['F8F4EA', 'F8F4EA', 'F8F4EA', 'F8F4EA'] }));
      blocks.push(para(run('', { size: 4 }), { after: 0, line: 100 }));
    });

    // 05 strengths
    blocks.push(sectionTitle('05', T.strengths));
    (model.strengths || []).forEach(x => blocks.push(para(run('—  ', { size: 11, bold: true, color: 'A5472F' }) + run(x, { size: 11, color: '20241F' }), { after: 70, line: 310 })));

    // 06 blind spots
    blocks.push(sectionTitle('06', T.blind));
    (model.blindspots || []).forEach(x => blocks.push(para(run('—  ', { size: 11, bold: true, color: 'A5472F' }) + run(x, { size: 11, color: '20241F' }), { after: 70, line: 310 })));

    // 07 advice
    blocks.push(sectionTitle('07', T.advice));
    (model.advice || []).forEach((x, i) => {
      blocks.push(para(
        run(String(i + 1).padStart(2, '0') + '   ', { size: 9.5, bold: true, color: 'A5472F', font: 'Georgia' }) + run(x, { size: 11, color: '20241F' }),
        { after: 90, line: 320 }
      ));
    });

    // 08 goals
    blocks.push(sectionTitle('08', T.goals));
    const goals = model.goals && model.goals.length ? model.goals : [{ text: T.emptyGoal, due: '' }];
    goals.forEach(g => {
      const line = [
        run('□   ', { size: 14, bold: true, color: 'A5472F' }),
        run(g.text, { size: 12, bold: true, color: '20241F' })
      ];
      if (g.due) line.push(run('    ' + T.goalDue + g.due, { size: 9.5, color: '6C6A5F' }));
      blocks.push(para(line.join(''), { before: 60, after: 60, line: 320, border: bottomRule('D5CCBB', 4) }));
    });
    blocks.push(para(run(zh ? '（建议与目标由类型与五维强度推导，可随时回到网页更换并重新导出。）' : '(Advice and goals are derived from your type and axis strength; change them on the page anytime and export again.)', { size: 8.5, color: '6C6A5F', italic: true }), { before: 80, after: 160, line: 240 }));

    // 09 all answers (appendix)
    blocks.push(sectionTitle('09', T.answers));
    (model.answers || []).forEach(a => {
      blocks.push(para(
        run(String(a.n || '').padStart(2, '0') + '  ', { size: 8.5, bold: true, color: 'A5472F', spacing: 20 }) + run(`${a.dim} · ${a.facet}`, { size: 8.5, color: '6C6A5F' }),
        { before: 90, after: 24, line: 260, keepNext: true }
      ));
      blocks.push(para(
        run(a.statement, { size: 9.5, color: '363C36' }) + run('   →   ', { size: 9.5, color: 'A5472F' }) + run(a.answer, { size: 10, bold: true, color: '20241F' }),
        { after: 80, line: 290, border: bottomRule('D5CCBB', 4) }
      ));
    });

    // footer
    blocks.push(para(run(T.footer, { size: 8, color: '6C6A5F' }), { before: 280, after: 0, line: 260, border: bottomRule('20241F', 6) }));

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${blocks.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="720"/></w:sectPr></w:body></w:document>`;
  }

  const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`;

  const ROOT_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`;

  const DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;

  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:color w:val="1E2B25"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;

  function buildCore(model) {
    const iso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xmlEsc(model.lang === 'en' ? 'Yearpage · The 2026 Annual Report' : '岁页 YEARPAGE · 2026 年度报告')}</dc:title><dc:creator>岁页 YEARPAGE</dc:creator><cp:lastModifiedBy>岁页 YEARPAGE</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${iso}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${iso}</dcterms:modified></cp:coreProperties>`;
  }
  const APP_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>Yearpage</Application><DocSecurity>0</DocSecurity><ScaleCrop>false</ScaleCrop><LinksUpToDate>false</LinksUpToDate><SharedDoc>false</SharedDoc><HyperlinksChanged>false</HyperlinksChanged><AppVersion>16.0000</AppVersion></Properties>`;

  /* ── stored ZIP (no compression) ────── */
  let crcTable = null;
  function crc32(u8) {
    if (!crcTable) {
      crcTable = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        crcTable[n] = c >>> 0;
      }
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) crc = crcTable[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((Math.floor(now.getSeconds() / 2)) & 31);
    const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    const parts = [], central = [];
    let offset = 0;
    files.forEach(f => {
      const name = enc.encode(f.name);
      const data = enc.encode(f.text);
      const crc = crc32(data);
      const lh = new Uint8Array(30 + name.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, name.length, true);
      lv.setUint16(28, 0, true);
      lh.set(name, 30);
      parts.push(lh, data);
      const ch = new Uint8Array(46 + name.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(name, 46);
      central.push(ch);
      offset += lh.length + data.length;
    });
    const centralSize = central.reduce((s, c) => s + c.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true); ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);
    return new Blob([...parts, ...central, eocd], { type: MIME });
  }

  function build(model) {
    const files = [
      { name: '[Content_Types].xml', text: CONTENT_TYPES },
      { name: '_rels/.rels', text: ROOT_RELS },
      { name: 'word/document.xml', text: buildDocument(model) },
      { name: 'word/styles.xml', text: STYLES },
      { name: 'word/_rels/document.xml.rels', text: DOC_RELS },
      { name: 'docProps/core.xml', text: buildCore(model) },
      { name: 'docProps/app.xml', text: APP_XML }
    ];
    return zipStore(files);
  }

  function plainText(model) {
    const zh = model.lang !== 'en';
    const L = [];
    L.push(zh ? '岁页 YEARPAGE · 2026 年度类型报告' : 'YEARPAGE · THE 2026 TYPE REPORT');
    L.push(zh ? `2026 年，你是 ${model.code} 型「${model.typeName}」` : `In 2026, you were ${model.code} — ${model.typeName}`);
    L.push(zh ? `气质组：${model.temperamentName}   身份节奏：${model.identityName}   情绪底色：${model.emotionName}` : `Temperament: ${model.temperamentName}   Identity: ${model.identityName}   Mood: ${model.emotionName}`);
    L.push('');
    L.push(`${zh ? '姓名' : 'Name'}：${model.name}   ${zh ? '海报编号' : 'Poster no.'}：NO.${model.seedCode}   ${zh ? '版式' : 'Layout'}：${model.styleName}`);
    L.push(`${zh ? '题量' : 'Length'}：${model.tierLabel}   ${zh ? '生成日期' : 'Date'}：${model.dateText}`);
    L.push('');
    L.push(`【01 ${zh ? '类型概览' : 'OVERVIEW'}】`);
    L.push(model.typeVerdict || '');
    L.push(model.verdict || '');
    L.push(model.desc || '');
    if (model.identityDesc) L.push(`${model.identityName} — ${model.identityDesc}`);
    if (model.adjectives && model.adjectives.length) L.push(`${zh ? '由类型决定的形容词' : 'TYPE-DRIVEN ADJECTIVES'}：${model.adjectives.join(' · ')}`);
    if (model.keywords && model.keywords.length) L.push(`${zh ? '年度关键词' : 'KEYWORDS'}：${model.keywords.join(' · ')}`);
    if (model.emotionDesc) L.push(`${zh ? '情绪底色' : 'Mood'}：${model.emotionName} — ${model.emotionDesc}`);
    L.push('');
    L.push(`【02 ${zh ? '五维行为倾向' : 'FIVE AXIS SCORES'}】`);
    L.push(zh ? '参考 16Personalities 五维框架的自评量表（非官方）。0–100 连续分值，靠近 50 为摇摆。' : 'A five-axis self-report inspired by the 16Personalities framework (not official). Continuous 0–100; near 50 = swing.');
    (model.dims || []).forEach(d => {
      const band = d.swing ? (zh ? '摇摆' : 'SWING') : (d.intensity === 'clear' ? (zh ? '明显' : 'CLEAR') : (zh ? '偏向' : 'LEANS'));
      L.push(`${d.dimName}（${d.left}/${d.right}）：${d.left} ${d.leftName} ${d.leftPct}% / ${d.right} ${d.rightName} ${d.rightPct}% → ${d.letter}（${band}）`);
    });
    L.push('');
    L.push(`【03 ${zh ? '子面向明细' : 'SUB-FACETS'}】`);
    (model.dims || []).forEach(d => {
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      L.push(`${d.dimName} → ${d.letter} ${landPct}%`);
      (d.facets || []).forEach(f => {
        const fpct = f.letter === d.right ? f.rightPct : f.leftPct;
        L.push(`  ${f.name}（${f.leftName} / ${f.rightName}）：${f.letter} ${fpct}%${f.swing ? (zh ? ' · 摇摆' : ' · SWING') : ''}${f.pushes ? (zh ? ' · 推向' : ' · pushes') : ''}（${zh ? '基于' : 'n='} ${f.n} ${zh ? '题' : ''}）`);
      });
      if (d.pusherLine) L.push(`  ${d.pusherLine}`);
    });
    L.push('');
    L.push(`【04 ${zh ? '每维作答证据' : 'ANSWER EVIDENCE PER AXIS'}】`);
    (model.dims || []).forEach(d => {
      const rows = (model.dimEvidence && model.dimEvidence[d.key]) || [];
      const landPct = d.letter === d.right ? d.rightPct : d.leftPct;
      L.push(`${d.dimName} → ${d.letter} ${landPct}%${d.swing ? ' · ' + (zh ? '摇摆' : 'SWING') : ''}`);
      if (!rows.length) { L.push(zh ? '  （这一档没有落到该维度的题目）' : '  (no question in this length feeds this axis)'); return; }
      rows.forEach(r => L.push(`  ${r.statement} → ${r.answerLabel}（${r.facetName} · ${r.dirLabel}）`));
    });
    L.push('');
    L.push(`【05 ${zh ? '你的优势' : 'YOUR STRENGTHS'}】`);
    (model.strengths || []).forEach(x => L.push(`— ${x}`));
    L.push('');
    L.push(`【06 ${zh ? '容易卡住的地方' : 'WHERE YOU GET STUCK'}】`);
    (model.blindspots || []).forEach(x => L.push(`— ${x}`));
    L.push('');
    L.push(`【07 ${zh ? '给 2027 的具体建议' : 'CONCRETE ADVICE FOR 2027'}】`);
    (model.advice || []).forEach((x, i) => L.push(`${String(i + 1).padStart(2, '0')}  ${x}`));
    L.push('');
    L.push(`【08 ${zh ? '2027 目标' : 'GOALS FOR 2027'}】`);
    (model.goals || []).forEach(g => L.push(`□  ${g.text}${g.due ? `（${zh ? '频率 / 衡量' : 'cadence / measure'}：${g.due}）` : ''}`));
    L.push('');
    L.push(`【09 ${zh ? '全部作答' : 'ALL ANSWERS'}】`);
    (model.answers || []).forEach(a => L.push(`${String(a.n || '').padStart(2, '0')} [${a.dim} · ${a.facet}] ${a.statement} → ${a.answer}`));
    L.push('');
    L.push(zh ? '—— 岁页 YEARPAGE · 2026 年度类型报告 · 参考 16Personalities 五维框架的自评量表（非官方）· 本内容由浏览器在本机生成，未上传服务器。' : '— Yearpage · The 2026 Type Report · A five-axis self-report inspired by the 16Personalities framework (not official) · Generated in your browser; nothing uploaded.');
    return L.join('\n');
  }

  window.YP_DOCX = { build, plainText, MIME };
})();
