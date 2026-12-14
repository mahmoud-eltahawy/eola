/**
 * Single source of truth for terminology: key -> [Arabic (Egyptian curriculum), English].
 * Content writes `{{key}}` / `{{key|inflected Arabic}}`. "univ" entries are university-level words
 * that school books do not cover: verify them against your textbook.
 */
export const TERMS = {
  vector: ['المتجه', 'Vector'],
  zeroVector: ['المتجه الصفري', 'Zero vector'],
  scalarQty: ['الكمية القياسية', 'Scalar quantity'],
  vectorQty: ['الكمية المتجهة', 'Vector quantity'],
  scalar: ['العدد الحقيقي (الكمية القياسية)', 'Scalar'],
  magnitude: ['معيار المتجه (طوله)', 'Magnitude / Norm'],
  direction: ['الاتجاه', 'Direction'],
  displacement: ['الإزاحة', 'Displacement'],
  component: ['المركبة', 'Component'],
  coordinates: ['الإحداثيات', 'Coordinates'],
  origin: ['نقطة الأصل', 'Origin'],
  coordPlane: ['المستوى الإحداثي', 'Coordinate plane'],
  xAxis: ['المحور السيني (س)', 'x-axis'],
  yAxis: ['المحور الصادي (ص)', 'y-axis'],
  zAxis: ['المحور العيني (ع)', 'z-axis'],
  dimension: ['البُعد', 'Dimension'],
  unitVector: ['متجه الوحدة', 'Unit vector'],
  basisVectors: ['متجها الوحدة الأساسيان', 'Standard basis vectors'],
  resultant: ['المحصلة', 'Resultant'],
  vectorAdd: ['جمع المتجهات', 'Vector addition'],
  triangleRule: ['قاعدة المثلث', 'Triangle rule'],
  scalarMult: ['ضرب متجه في عدد حقيقي', 'Scalar multiplication'],
  matrix: ['المصفوفة', 'Matrix'],
  row: ['الصف', 'Row'],
  column: ['العمود', 'Column'],
  determinant: ['المحدد', 'Determinant'],
  unitSquare: ['مربع الوحدة', 'Unit square'],
  // university (univ)
  linComb: ['التركيب الخطي', 'Linear combination'],
  span: ['الفضاء المولَّد', 'Span'],
  independent: ['مستقلة خطيًا', 'Linearly independent'],
  dependent: ['مرتبطة خطيًا', 'Linearly dependent'],
  basis: ['الأساس', 'Basis'],
  linTransform: ['التحويل الخطي', 'Linear transformation'],
  matVec: ['ضرب مصفوفة في متجه', 'Matrix–vector product'],
  image: ['صورة التحويل', 'Image'],
  composition: ['تركيب التحويلات', 'Composition'],
} as const satisfies Readonly<Record<string, readonly [ar: string, en: string]>>;

export type TermKey = keyof typeof TERMS;
export const isTermKey = (k: string): k is TermKey => Object.hasOwn(TERMS, k);
