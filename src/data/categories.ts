// 블로그 분류. 글 파일에는 slug(영문)가 저장되고, 화면에는 label이 보인다.
// 4개 분류 확정(2026-12-23): apply(딥 포레스트), use(딥 틸), cost(딥 에스프레소), choose(딥 인디고).
export const CATEGORIES = [
  { slug: 'apply', label: '장기요양 신청·등급', desc: '등급 신청부터 판정, 갱신까지의 순서' },
  { slug: 'use', label: '방문요양 이용', desc: '계약, 방문 계획, 이용 중 바꾸고 싶을 때' },
  { slug: 'cost', label: '비용·제도', desc: '본인부담금, 월 한도액, 제도 기준' },
  { slug: 'choose', label: '서비스 비교·선택', desc: '등급별 급여, 서비스 차이, 기관 고르는 기준' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [CategorySlug, ...CategorySlug[]];
export const categoryOf = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
