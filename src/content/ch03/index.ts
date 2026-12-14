import type { Chapter } from '../types';
import matrix from './scenes/matrix';
import play from './scenes/play';
import det from './scenes/det';
import quiz from './quiz';

const chapter: Chapter = {
  id: 'ch03',
  chapter: 'الفصل الثالث', title: 'المصفوفات كتحويلات خطية',
  summary: '{{matrix}} ليست جدول أرقام، بل <strong>حركة</strong> تحرّك {{coordPlane}} كله. ستجد هنا ما درسته في الثانوية عن {{row|الصفوف}} و{{column|الأعمدة}} و{{determinant}}، لكن مع معناه الهندسي.',
  sections: [
    { scene: matrix, title: 'ما معنى «تحويل»؟', html: '<p>{{linTransform}} دالة: تُدخل متجهًا وتخرج متجهًا. تخيّل {{coordPlane}} ورقة مطاطية: تمسك {{origin}} وتحرّك الورقة (تدويرها أو شدّها أو قلبها).</p><p>يكون التحويل <strong>خطيًا</strong> بشرطين: <strong>{{origin}} ثابتة</strong>، و<strong>خطوط الشبكة تبقى مستقيمة ومتوازية ومتساوية التباعد</strong>. لو انحنت الخطوط (كما في دوّامة) فهو ليس خطيًا.</p><p class="tip">شاهد كيف تتغير الشبكة في كل حركة، وتأكد أن خطوطها تبقى مستقيمة.</p>' },
    { scene: matrix, title: 'الأعمدة هي وجهة الأساس', html: '<p>يكفي أن نعرف أين ذهب <code>î</code> و<code>ĵ</code> ({{basisVectors}})، لأن أي متجه هو {{linComb}} منهما: ما جرى لهما يجري للتركيب كله.</p><p>لذلك نكتب مكان <code>î</code> الجديد في {{column|العمود الأول}} ومكان <code>ĵ</code> في {{column|العمود الثاني}}. المصفوفة <code>[a b; c d]</code> ترسل <code>î</code> إلى <code>(a, c)</code> و<code>ĵ</code> إلى <code>(b, d)</code>.</p><p class="tip">السهم الأخضر هو العمود الأول، والأحمر هو العمود الثاني. المصفوفة المعروضة في الأعلى تتغير معهما.</p>' },
    { scene: play, title: 'احسب بنفسك', html: '<p>{{matVec}}: اضرب <code>x</code> في العمود الأول و<code>y</code> في الثاني ثم اجمع:</p><p><code>[a b; c d] [x; y] = x·(a, c) + y·(b, d) = [ax + by; cx + dy]</code></p><p><strong>مثال:</strong> المصفوفة <code>[1 1; 0 1]</code> على <code>[1; 1]</code> تعطي <code>1·(1,0) + 1·(1,1) = [2; 1]</code>.</p><p class="tip"><strong>ربط بالكتاب المدرسي:</strong> هذا هو «ضرب مصفوفة في مصفوفة عمود» بقاعدة «صف في عمود» التي درستها، لكننا الآن نرى المعنى: كل ناتج هو {{linComb}} للأعمدة.</p>' },
    { scene: det, title: 'المحدد', html: '<p>التحويل يمدّ كل المساحات أو يضغطها <strong>بنفس النسبة</strong>. {{unitSquare}} مساحته 1، فمساحة صورته تساوي هذه النسبة، وهي {{determinant}}.</p><p>مثال: <code>[3 0; 0 2]</code> يمدّ المربع إلى مستطيل 3×2، فالمحدد 6. وبالصيغة التي تعرفها: <code>det = ad − bc = 3·2 − 0 = 6</code>.</p><p><strong>صفر</strong> يعني أن المستوى انهار على خط (فقدنا بُعدًا) وأن المصفوفة <strong>ليس لها معكوس</strong>. و<strong>سالب</strong> يعني أن الاتجاه انقلب كالمرآة.</p>' },
  ],
  glossary: [
    ['linTransform', 'دالة تحرّك المستوى مع إبقاء الأصل ثابتًا والخطوط مستقيمة ومتوازية متساوية التباعد.'],
    ['matrix', 'جدول أعمدته هي صور متجهي الأساس بعد التحويل.'],
    ['matVec', '<code>x·(العمود 1) + y·(العمود 2)</code>.'],
    ['determinant', 'معامل تغيّر المساحات؛ صفره يعني انهيار بُعد، وسالبه يعني انقلاب الاتجاه.'],
    ['unitSquare', 'المربع الذي رؤوسه (0,0) و(1,0) و(1,1) و(0,1)، ومساحته 1.'],
  ],
  quiz,
};

export default chapter;
