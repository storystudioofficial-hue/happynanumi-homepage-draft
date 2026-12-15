import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, abs } from '../data/site';
import { CATEGORIES } from '../data/categories';

// 블로그 RSS(본문 전체). 네이버 서치어드바이저 RSS 제출용 주소(/rss.xml). 2026-12-15.
// 사이트맵과 같은 기준으로 공개 글만 넣는다: 초안 아님 + 게시일 지남 + 검색 제외 아님.
// 본문의 '/'로 시작하는 이미지·링크 주소는 절대 주소로 바꾼다(피드 리더는 상대 주소를 못 연다).
const esc = (s: string) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
const cdata = (html: string) => `<![CDATA[${html.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
const absolutize = (html: string) =>
  html.replace(/\b(src|href)="\/(?!\/)/g, (_, attr) => `${attr}="${SITE.url}/`);
const label = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;

export const GET: APIRoute = async () => {
  const now = Date.now();
  const posts = (await getCollection('blog', ({ data }) => !data.draft && !data.noindex && data.pubDate.getTime() <= now))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());

  const items = posts.map((p) => {
    const url = abs(`/blog/${p.id}/`);
    const html = absolutize(p.rendered?.html ?? '');
    const sources = p.data.sources.length
      ? `<h2>근거로 확인한 자료</h2><ul>${p.data.sources.map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul>`
      : '';
    return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${p.data.pubDate.toUTCString()}</pubDate>
      <category>${esc(label(p.data.category))}</category>
      <description>${esc(p.data.description)}</description>
      <content:encoded>${cdata(html + sources)}</content:encoded>
    </item>`;
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE.name)} 블로그</title>
    <link>${abs('/blog/')}</link>
    <description>${esc(`${SITE.name}(광주 광산구 ${SITE.kind})가 장기요양 신청·비용·이용 방법을 법령과 공단 기준으로 정리한 글`)}</description>
    <language>ko</language>
    <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
${posts.length ? `    <lastBuildDate>${posts[0].data.pubDate.toUTCString()}</lastBuildDate>\n` : ''}${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
