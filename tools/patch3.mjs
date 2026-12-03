import fs from 'node:fs';
const add = ' 팔자핀다는 기본값으로 시계 시각 그대로(자시 23시~0시 59분) 계산하고, 계산 옵션에서 서울 기준 약 32분 보정을 켤 수 있어요. 경계 시간대에 태어났다면 두 결과를 모두 확인해 보세요.';
const targets = { 'manseryeok-boneun-beop': '보는 방식이 널리 쓰여요.', 'muryo-saju-check': '안내가 있는지 보세요.', 'taeeonan-sigan-moreul-ttae': '둘 다 후보로 둬야 해요.', 'yajasi-jojasi': '분 단위로 계산하는 곳도 있어요. 경계에서 몇 분 차이로 갈리는 출생이라면 이 점도 확인해요.' };
for (const [slug, needle] of Object.entries(targets)) { const f = `content/articles/${slug}.md`; let t = fs.readFileSync(f, 'utf8'); if (t.includes('약 32분 보정')) continue; const i = t.indexOf(needle); if (i < 0) { console.log('needle missing', slug); continue; } t = t.slice(0, i + needle.length) + add + t.slice(i + needle.length); fs.writeFileSync(f, t); console.log('patched', slug); }
