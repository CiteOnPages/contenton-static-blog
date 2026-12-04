# 콘텐츠온 정적 블로그

콘텐츠온이 글을 커밋하는 블로그 저장소의 템플릿이다. Eleventy 3로 빌드한다.

- 빌드: `npm ci && npm run build` → `_site/`
- 브랜드마다 바꿀 값은 `src/_data/site.json` 하나에 있다. 도메인이 바뀌면 `url`만 바꾼다.
- `src/posts/`, `src/_speakers/`, `src/images/`, `src/_data/site.json`은 콘텐츠온이 쓴다. 손으로 고치면 다음 발행 때 덮어쓴다.
- 배포는 `.github/workflows/`의 워크플로가 한다. 저장소 Actions 변수 `CONTENTON_HOSTING`(`github_pages`·`vercel`·`cloudflare_pages`)과 이름이 같은 호스팅의 워크플로만 돈다. 변수와 Secrets는 콘텐츠온이 넣는다.
- 원본은 콘텐츠온 저장소 `templates/static-blog/`다. 이 저장소에서 직접 고치지 않는다.
