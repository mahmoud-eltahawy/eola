import type { Chapter } from '../types';
import lincomb from './scenes/lincomb';
import build from './scenes/build';
import span from './scenes/span';
import quiz from './quiz';

const chapter: Chapter = {
  id: 'ch02',
  chapter: 'الفصل الثاني', title: 'التركيب الخطي والفضاء المولَّد والأساس',
  summary: 'عندما تكتب <code>[3; 2]</code> فأنت تعطي <strong>وصفة</strong> لبناء {{vector}} من قطع جاهزة. هذا الفصل عن القطع وما يمكن بناؤه منها. في الثانوية تعاملت مع هذه الفكرة حين كتبت متجهًا بدلالة {{basisVectors}}؛ هنا نأخذها أبعد.',
  sections: [
    { scene: lincomb, title: 'الإحداثيات وصفة', html: '<p>خذ متجهين طول كل منهما 1: <code>î</code> يشير في اتجاه {{xAxis}} و<code>ĵ</code> في اتجاه {{yAxis}}. هما {{basisVectors}}.</p><p>الإحداثيات <code>[3; 2]</code> تعني: خذ <strong>3</strong> نسخ من <code>î</code> و<strong>2</strong> من <code>ĵ</code> وضعها خلف بعض، أي <code>3î + 2ĵ</code>. الأعداد 3 و2 هي {{scalar|أعداد حقيقية}} تمدّ متجهي الأساس.</p><p>كتابة مثل <code>a·î + b·ĵ</code> تسمى {{linComb}}.</p><p class="tip"><strong>ربط بالكتاب المدرسي:</strong> الكتاب يرمز لمتجهي الوحدة بـ س و ص (وع في الفضاء)، ويطلب منك «التعبير عن متجه بدلالة متجهات الوحدة الأساسية»: هذه هي الفكرة نفسها بالضبط.</p>' },
    { scene: build, title: 'جرّب بنفسك', html: '<p>حرّك المنزلقين <code>a</code> و<code>b</code>. السهم الأخضر هو <code>a</code> نسخ من <code>î</code> والأحمر هو <code>b</code> نسخ من <code>ĵ</code>، والذهبي هو النتيجة، وبجانبه {{vector}} الناتج بالأرقام.</p><p class="tip"><strong>تحدٍّ:</strong> كيف تصل إلى <code>[3; -1]</code>؟ ولماذا لا توجد طريقة أخرى؟ (كل متجه له وصفة واحدة فقط من هذين المتجهين).</p>' },
    { scene: span, title: 'الفضاء المولَّد', html: '<p>بدّل الآن متجهي الأساس بأي متجهين <code>v</code> و<code>w</code>. كل نقطة <strong>ذهبية</strong> هي نهاية متجه ناتج عن <code>a·v + b·w</code> بقيم مختلفة لـ<code>a</code> و<code>b</code>.</p><p>مجموعة كل هذه النقاط تسمى {{span}}. في أغلب الحالات يملأ متجهان {{coordPlane}} كله.</p>' },
    { scene: span, title: 'حين يضيع بُعد', html: '<p>انتظر قليلًا في الشكل: يتحرك <code>w</code> حتى يصبح على امتداد <code>v</code>. تنهار كل النقاط على <strong>خط واحد</strong>، لأن <code>w</code> لا يضيف اتجاهًا جديدًا: يمكن بناؤه من <code>v</code> وحده. نقول إن المتجهين {{dependent}}، وإلا فهما {{independent}}.</p><p>{{basis}} لفضاء ما: متجهات {{independent|مستقلة خطيًا}} ومدّها (الفضاء المولَّد) هو الفضاء كله. ففي المستوى نحتاج متجهين، وفي الفضاء ثلاثة.</p><p class="tip">خطأ شائع: ثلاثة متجهات في المستوى ليست {{basis|أساسًا}}، لأن أحدها زائد دائمًا.</p>' },
  ],
  glossary: [
    ['basisVectors', '<code>î = [1; 0]</code> و<code>ĵ = [0; 1]</code> (س و ص في الكتاب المدرسي): قطعتا البناء القياسيتان للمستوى.'],
    ['linComb', 'متجه من الشكل <code>a·v + b·w</code>: تمديد كل متجه ثم جمعهما.'],
    ['span', 'مجموعة كل التراكيب الخطية الممكنة لمتجهات معطاة.'],
    ['dependent', 'يمكن بناء أحد المتجهات من الباقي، فلا يضيف بُعدًا.'],
    ['independent', 'لا يمكن بناء أي متجه منها من الباقي.'],
    ['basis', 'مجموعة متجهات مستقلة خطيًا ومداها الفضاء كله.'],
  ],
  quiz,
};

export default chapter;
