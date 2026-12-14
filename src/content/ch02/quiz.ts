import type { Quiz } from '../types';

const quiz: Quiz = { passThreshold: 0.7, questions: [
  { kind: 'choice', question: 'ما التركيبة الخطية <code>3î + 2ĵ</code>؟',
    answers: ['<code>[3; 2]</code>', '<code>[2; 3]</code>', '<code>[5; 0]</code>', '<code>[1; 1]</code>'], correct: 0,
    explanation: 'نضرب <code>î=[1;0]</code> في 3 و<code>ĵ=[0;1]</code> في 2 ثم نجمع.' },
  { kind: 'choice', question: 'ما مدى المتجهين <code>[1; 2]</code> و<code>[2; 4]</code>؟',
    answers: ['خط مستقيم', 'المستوى كله', 'نقطة الأصل فقط', 'لا يمكن تحديده'], correct: 0,
    explanation: 'الثاني ضعف الأول، فهما {{dependent}} ويقعان على خط واحد.' },
  { kind: 'boolean', question: 'هل يشكّل <code>[1; 0]</code> و<code>[1; 1]</code> أساسًا للمستوى؟',
    correct: true,
    explanation: 'نعم، فهما {{independent}} و{{span|مداهما}} {{coordPlane}} كله.' },
]};

export default quiz;
