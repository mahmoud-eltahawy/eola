import type { Quiz } from '../types';

const quiz: Quiz = {
  passThreshold: 0.7,
  questions: [
    { kind: 'choice', question: 'في منظور طالب الفيزياء، ما الذي يحدد متجهًا؟',
      answers: ['طوله واتجاهه فقط', 'موقعه في الفضاء', 'إحداثياته فقط', 'طوله فقط'], correct: 0,
      explanation: '{{vectorQty}}: ما يميزها هو <strong>{{magnitude|معيارها (طولها)}}</strong> و<strong>{{direction|اتجاهها}}</strong>.' },
    { kind: 'choice', question: 'في علوم الحاسب، ما هو المتجه؟',
      answers: ['قائمة مرتبة من الأرقام', 'سهم في الفضاء', 'طول واتجاه فقط', 'عدد واحد'], correct: 0,
      explanation: 'المتجه في CS هو <strong>قائمة مرتبة</strong>. الترتيب مهم.' },
    { kind: 'choice', question: 'ما إحداثيات المتجه الذي يمشي 3 خطوات يمينًا ثم 2 لأعلى؟',
      answers: ['<code>[3; 2]</code>', '<code>[2; 3]</code>', '<code>[-3; 2]</code>', '<code>[3; -2]</code>'], correct: 0,
      explanation: 'الرقم الأول للمحور x، والثاني للمحور y.' },
    { kind: 'choice', question: 'ما مجموع <code>[1; 2]</code> + <code>[3; -1]</code>؟',
      answers: ['<code>[4; 1]</code>', '<code>[4; 3]</code>', '<code>[-2; 3]</code>', '<code>[3; 1]</code>'], correct: 0,
      explanation: 'نجمع كل {{component|مركبة}} مع نظيرتها: 1+3=4، 2+(-1)=1.' },
    { kind: 'choice', question: 'عند ضرب متجه في العدد <code>-1</code>، ماذا يحدث؟',
      answers: ['ينقلب اتجاهه مع بقاء طوله', 'يصبح صفرًا', 'يتضاعف طوله', 'لا شيء يتغير'], correct: 0,
      explanation: 'العدد السالب يقلب الاتجاه.' },
    { kind: 'boolean', question: 'هل للمتجهين <code>[1; 2]</code> و <code>[2; 4]</code> نفس الاتجاه؟',
      correct: true,
      explanation: 'نعم. <code>[2; 4]</code> هو <code>2 · [1; 2]</code> — نفس الاتجاه لكنه أطول.' },
    { kind: 'choice', question: 'ماذا يعني المتجه <code>[2; 1; 1.5]</code> في الفضاء ثلاثي الأبعاد؟',
      answers: ['امشِ 2 على x، ثم 1 على y، ثم 1.5 على z',
                'امشِ 2 على x، ثم 1.5 على y، ثم 1 على z',
                'امشِ 1.5 على x، ثم 1 على y، ثم 2 على z',
                'امشِ 3.5 خطوات في أي اتجاه'], correct: 0,
      explanation: 'الترتيب دائمًا (x, y, z).' },
    { kind: 'choice', question: 'لجمع متجهين حسابيًا، نجمع...',
      answers: ['كل مكوّن مع نظيره', 'الطولين فقط', 'الزوايا فقط', 'الطول والزاوية'], correct: 0,
      explanation: '{{vectorAdd}} يعمل <strong>{{component|مركبة بمركبة}}</strong>.' },
  ],
};

export default quiz;
