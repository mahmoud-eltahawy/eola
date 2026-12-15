import { describe, expect, test } from 'bun:test';
import { matrixShapeErrors, parseGlossaryMd, parseLesson, parseQuizMd } from './parse';

describe('parseLesson', () => {  test('title, preamble summary and scene-bound sections', () => {
    const r = parseLesson('# عنوان\n\nملخص الفصل\n\n## أ\n<!-- scene: first -->\n\nنص أ\n\n## ب\n<!-- scene: second -->\nنص ب\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.title).toBe('عنوان');
    expect(r.value.summary).toBe('ملخص الفصل');
    expect(r.value.sections.map((s) => s.scene)).toEqual(['first', 'second']);
    expect(r.value.sections[0]?.body).toBe('نص أ');
  });
  test('scene-alt is read right after the scene directive and never eats a check marker', () => {
    const r = parseLesson('# ع\n\n## أ\n<!-- scene: first -->\n<!-- scene-alt: سهم يتحرك يمينًا -->\n\nنص أ\n\n<!-- check: question -->\nس؟\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> ش.\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.sceneAlt).toBe('سهم يتحرك يمينًا');
    expect(r.value.sections[0]?.checkpoint?.question).toBe('س؟');
    expect(parseLesson('# ع\n\n## أ\n<!-- scene: first -->\n<!-- scene-alt:  -->\nنص').ok).toBe(false);
  });
  test('an epigraph is split from the summary', () => {
    const r = parseLesson('# ع\n\n> «حكمة»\n> — مصدر\n\nملخص\n\n## أ\n<!-- scene: x -->\nنص\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.quote).toEqual({ text: '«حكمة»', attribution: 'مصدر' });
    expect(r.value.summary).toBe('ملخص');
  });
  test('missing title / missing scene directive / unknown directive are errors', () => {
    expect(parseLesson('بدون عنوان\n\n## أ\n<!-- scene: x -->\nنص').ok).toBe(false);
    expect(parseLesson('# ع\n\n## أ\nنص بلا مشهد').ok).toBe(false);
    expect(parseLesson('# ع\n\n## أ\n<!-- camera: x -->\nنص').ok).toBe(false);
  });
  test('"## " inside a fenced code block is not a section', () => {
    const r = parseLesson('# ع\n\n## أ\n<!-- scene: x -->\n\n```\n## ليس قسمًا\n```\n');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.sections.length).toBe(1);
  });
  test('a question checkpoint is parsed out of the section body', () => {
    const md = '# ع\n\n## أ\n<!-- scene: x -->\n\nنص القسم\n\n<!-- check: question -->\nما الناتج؟\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> لأن 2.\n';
    const r = parseLesson(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.body).toBe('نص القسم');
    const cp = r.value.sections[0]?.checkpoint;
    expect(cp?.kind).toBe('question');
    if (cp?.kind === 'question') {
      expect(cp.question).toBe('ما الناتج؟');
      expect(cp.correct).toBe(1);
      expect(cp.answers.length).toBe(3);
    }
  });
  test('only <!-- check: question --> is a checkpoint marker', () => {
    const r = parseLesson('# ع\n\n## أ\n<!-- scene: x -->\n\nنص\n\n<!-- check: task -->\nحرّك المنزلقات.\n');
    expect(r.ok).toBe(false);
  });
  test('a checkpoint may carry a TIP hint after its explanation; a quiz may not', () => {
    const md = '# ع\n\n## أ\n<!-- scene: x -->\n\nنص\n\n<!-- check: question -->\nس؟\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> لأن 2.\n\n> [!TIP]\n> تذكّر أن الجمع بسيط.\n';
    const r = parseLesson(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.checkpoint?.hint).toBe('تذكّر أن الجمع بسيط.');
    expect(parseQuizMd('## س؟\n\n- [x] أ\n- [ ] ب\n\n> [!NOTE]\n> ش.\n\n> [!TIP]\n> تلميح.\n').ok).toBe(false);
  });
  test('broken checkpoints are errors', () => {
    const withCheck = (check: string): string => `# ع\n\n## أ\n<!-- scene: x -->\n\nنص\n\n${check}`;
    // fewer than 3 answers
    expect(parseLesson(withCheck('<!-- check: question -->\nس؟\n\n- [ ] 1\n- [x] 2\n\n> [!NOTE]\n> ش.\n')).ok).toBe(false);
    // two checked answers
    expect(parseLesson(withCheck('<!-- check: question -->\nس؟\n\n- [x] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> ش.\n')).ok).toBe(false);
    // no explanation
    expect(parseLesson(withCheck('<!-- check: question -->\nس؟\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n')).ok).toBe(false);
    // no question text
    expect(parseLesson(withCheck('<!-- check: question -->\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> ش.\n')).ok).toBe(false);
  });
});

const QUIZ = [
  '<!-- threshold: 0.5 -->',
  '',
  '## سؤال اختيار؟',
  '',
  '- [x] الإجابة الصحيحة',
  '- [ ] إجابة خاطئة',
  '',
  '> [!NOTE]',
  '> الشرح الأول.',
  '',
  '## سؤال صحيح/خطأ؟',
  '<!-- type: boolean -->',
  '',
  '- [x] صحيح',
  '- [ ] خطأ',
  '',
  '> [!NOTE]',
  '> الشرح الثاني.',
].join('\n');

describe('parseQuizMd', () => {
  test('threshold, choice and boolean questions', () => {
    const r = parseQuizMd(QUIZ);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.passThreshold).toBe(0.5);
    expect(r.value.questions.length).toBe(2);
    expect(r.value.questions[0]?.kind).toBe('choice');
    expect(r.value.questions[0]?.correct).toBe(0);
    expect(r.value.questions[0]?.explanation).toBe('الشرح الأول.');
    expect(r.value.questions[1]?.kind).toBe('boolean');
  });
  test('defaults to 0.7 and validates answers', () => {
    const plain = '## س؟\n\n- [ ] أ\n- [x] ب\n\n> [!NOTE]\n> لأن ب هو الصواب.\n';
    const r = parseQuizMd(plain);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.passThreshold).toBe(0.7);
    expect(parseQuizMd('## س؟\n\n- [x] أ\n- [x] ب\n\n> [!NOTE]\n> ش.\n').ok).toBe(false);
    expect(parseQuizMd('## س؟\n\n- [x] أ\n- [ ] ب\n').ok).toBe(false);
    expect(parseQuizMd('## س؟\n<!-- type: boolean -->\n\n- [x] نعم\n- [ ] لا\n\n> [!NOTE]\n> ش.\n').ok).toBe(false);
    expect(parseQuizMd('<!-- threshold: 2 -->\n\n## س؟\n\n- [x] أ\n- [ ] ب\n\n> [!NOTE]\n> ش.\n').ok).toBe(false);
  });
});

describe('matrixShapeErrors', () => {
  test('ragged rows are reported, rectangular ones are not', () => {
    expect(matrixShapeErrors('$\\begin{pmatrix} a & b \\\\ c \\end{pmatrix}$').length).toBe(1);
    expect(matrixShapeErrors('$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$')).toEqual([]);
    expect(matrixShapeErrors('$\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}$')).toEqual([]);
    expect(matrixShapeErrors('$\\begin{array}{c|c} a & b \\\\ c & d \\end{array}$')).toEqual([]);
  });
});

describe('parseGlossaryMd', () => {
  test('term headings with definition bodies', () => {
    const r = parseGlossaryMd('## {{vector}}\n\nمتجه.\n\n## {{matrix}}\n\nجدول.\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.map(([k]) => k)).toEqual(['vector', 'matrix']);
    expect(r.value[0]?.[1]).toBe('متجه.');
  });
  test('unknown, duplicate or empty entries are errors', () => {
    expect(parseGlossaryMd('## {{nope}}\n\nx\n').ok).toBe(false);
    expect(parseGlossaryMd('## {{vector}}\n\nx\n\n## {{vector}}\n\ny\n').ok).toBe(false);
    expect(parseGlossaryMd('## {{vector}}\n').ok).toBe(false);
    expect(parseGlossaryMd('مقدمة\n\n## {{vector}}\n\nx\n').ok).toBe(false);
  });
});
