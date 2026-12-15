import { describe, expect, test } from 'bun:test';
import { matrixShapeErrors, parseGlossaryMd, parseLesson, parseQuizMd } from './parse';

describe('parseLesson', () => {
  test('title, preamble summary and scene-bound sections', () => {
    const r = parseLesson('# Title\n\nChapter summary\n\n## A\n<!-- scene: first -->\n\nText A\n\n## B\n<!-- scene: second -->\nText B\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.title).toBe('Title');
    expect(r.value.summary).toBe('Chapter summary');
    expect(r.value.sections.map((s) => s.scene)).toEqual(['first', 'second']);
    expect(r.value.sections[0]?.body).toBe('Text A');
  });
  test('scene-alt is read right after the scene directive and never eats a check marker', () => {
    const r = parseLesson('# Title\n\n## A\n<!-- scene: first -->\n<!-- scene-alt: An arrow moves right -->\n\nText A\n\n<!-- check: question -->\nWhat is the result?\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> Because 2.\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.sceneAlt).toBe('An arrow moves right');
    expect(r.value.sections[0]?.checkpoint?.question).toBe('What is the result?');
    expect(parseLesson('# Title\n\n## A\n<!-- scene: first -->\n<!-- scene-alt:  -->\nText').ok).toBe(false);
  });
  test('an epigraph is split from the summary', () => {
    const r = parseLesson('# Title\n\n> "Wisdom"\n> — Source\n\nSummary\n\n## A\n<!-- scene: x -->\nText\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.quote).toEqual({ text: '"Wisdom"', attribution: 'Source' });
    expect(r.value.summary).toBe('Summary');
  });
  test('missing title / missing scene directive / unknown directive are errors', () => {
    expect(parseLesson('No title\n\n## A\n<!-- scene: x -->\nText').ok).toBe(false);
    expect(parseLesson('# Title\n\n## A\nText without a scene').ok).toBe(false);
    expect(parseLesson('# Title\n\n## A\n<!-- camera: x -->\nText').ok).toBe(false);
  });
  test('"## " inside a fenced code block is not a section', () => {
    const r = parseLesson('# Title\n\n## A\n<!-- scene: x -->\n\n```\n## not a section\n```\n');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.sections.length).toBe(1);
  });
  test('a question checkpoint is parsed out of the section body', () => {
    const md = '# Title\n\n## A\n<!-- scene: x -->\n\nSection text\n\n<!-- check: question -->\nWhat is the result?\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> Because 2.\n';
    const r = parseLesson(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.body).toBe('Section text');
    const cp = r.value.sections[0]?.checkpoint;
    expect(cp?.kind).toBe('question');
    if (cp?.kind === 'question') {
      expect(cp.question).toBe('What is the result?');
      expect(cp.correct).toBe(1);
      expect(cp.answers.length).toBe(3);
    }
  });
  test('only <!-- check: question --> is a checkpoint marker', () => {
    const r = parseLesson('# Title\n\n## A\n<!-- scene: x -->\n\nText\n\n<!-- check: task -->\nMove the sliders.\n');
    expect(r.ok).toBe(false);
  });
  test('a checkpoint may carry a TIP hint after its explanation; a quiz may not', () => {
    const md = '# Title\n\n## A\n<!-- scene: x -->\n\nText\n\n<!-- check: question -->\nWhat is the result?\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> Because 2.\n\n> [!TIP]\n> Remember that addition is simple.\n';
    const r = parseLesson(md);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.sections[0]?.checkpoint?.hint).toBe('Remember that addition is simple.');
    expect(parseQuizMd('## Question?\n\n- [x] A\n- [ ] B\n\n> [!NOTE]\n> Explanation.\n\n> [!TIP]\n> A hint.\n').ok).toBe(false);
  });
  test('broken checkpoints are errors', () => {
    const withCheck = (check: string): string => `# Title\n\n## A\n<!-- scene: x -->\n\nText\n\n${check}`;
    // fewer than 3 answers
    expect(parseLesson(withCheck('<!-- check: question -->\nQuestion?\n\n- [ ] 1\n- [x] 2\n\n> [!NOTE]\n> Explanation.\n')).ok).toBe(false);
    // two checked answers
    expect(parseLesson(withCheck('<!-- check: question -->\nQuestion?\n\n- [x] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> Explanation.\n')).ok).toBe(false);
    // no explanation
    expect(parseLesson(withCheck('<!-- check: question -->\nQuestion?\n\n- [ ] 1\n- [x] 2\n- [ ] 3\n')).ok).toBe(false);
    // no question text
    expect(parseLesson(withCheck('<!-- check: question -->\n- [ ] 1\n- [x] 2\n- [ ] 3\n\n> [!NOTE]\n> Explanation.\n')).ok).toBe(false);
  });
});

const QUIZ = [
  '<!-- threshold: 0.5 -->',
  '',
  '## A choice question?',
  '',
  '- [x] The correct answer',
  '- [ ] A wrong answer',
  '',
  '> [!NOTE]',
  '> The first explanation.',
  '',
  '## A true/false question?',
  '<!-- type: boolean -->',
  '',
  '- [x] True',
  '- [ ] False',
  '',
  '> [!NOTE]',
  '> The second explanation.',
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
    expect(r.value.questions[0]?.explanation).toBe('The first explanation.');
    expect(r.value.questions[1]?.kind).toBe('boolean');
  });
  test('defaults to 0.7 and validates answers', () => {
    const plain = '## Question?\n\n- [ ] A\n- [x] B\n\n> [!NOTE]\n> Because B is right.\n';
    const r = parseQuizMd(plain);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.passThreshold).toBe(0.7);
    expect(parseQuizMd('## Question?\n\n- [x] A\n- [x] B\n\n> [!NOTE]\n> Explanation.\n').ok).toBe(false);
    expect(parseQuizMd('## Question?\n\n- [x] A\n- [ ] B\n').ok).toBe(false);
    expect(parseQuizMd('## Question?\n<!-- type: boolean -->\n\n- [x] Yes\n- [ ] No\n\n> [!NOTE]\n> Explanation.\n').ok).toBe(false);
    expect(parseQuizMd('<!-- threshold: 2 -->\n\n## Question?\n\n- [x] A\n- [ ] B\n\n> [!NOTE]\n> Explanation.\n').ok).toBe(false);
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
    const r = parseGlossaryMd('## {{vector}}\n\nA vector.\n\n## {{matrix}}\n\nA matrix.\n');
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.map(([k]) => k)).toEqual(['vector', 'matrix']);
    expect(r.value[0]?.[1]).toBe('A vector.');
  });
  test('unknown, duplicate or empty entries are errors', () => {
    expect(parseGlossaryMd('## {{nope}}\n\nx\n').ok).toBe(false);
    expect(parseGlossaryMd('## {{vector}}\n\nx\n\n## {{vector}}\n\ny\n').ok).toBe(false);
    expect(parseGlossaryMd('## {{vector}}\n').ok).toBe(false);
    expect(parseGlossaryMd('Intro\n\n## {{vector}}\n\nx\n').ok).toBe(false);
  });
});
