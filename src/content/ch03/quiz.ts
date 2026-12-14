import type { Quiz } from '../types';

const quiz: Quiz = { passThreshold: 0.7, questions: [
  { kind: 'choice', question: 'إلى أين ترسل المصفوفة <code>[2 1; 0 3]</code> المتجه <code>î</code>؟',
    answers: ['<code>(2, 0)</code>', '<code>(1, 3)</code>', '<code>(2, 1)</code>', '<code>(0, 3)</code>'], correct: 0,
    explanation: 'صورة <code>î</code> هي {{column|العمود الأول}}: <code>(2, 0)</code>.' },
  { kind: 'choice', question: 'ما محدد المصفوفة <code>[2 0; 0 3]</code>؟',
    answers: ['6', '5', '0', '1'], correct: 0,
    explanation: '<code>ad − bc = 2·3 − 0 = 6</code>: تضاعف المساحات 6 مرات.' },
  { kind: 'choice', question: 'ماذا يعني أن محدد التحويل صفر؟',
    answers: ['ينهار الفضاء على بُعد أقل', 'لا يتغير شيء', 'ينعكس الاتجاه', 'تتضاعف المساحات'], correct: 0,
    explanation: 'المساحة تصير صفرًا: كل المستوى يُضغط على خط أو نقطة.' },
]};

export default quiz;
