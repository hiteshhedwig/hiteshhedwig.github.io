// Related-writing selection. A single shared tag is too weak a signal on
// this content (generic tags like "python" or "intuition" connect unrelated
// posts), so relatedness requires either ≥2 shared tags or the same related
// project. When nothing qualifies the block is hidden — no filler.
export function relatedPosts(post, allPosts, { minShared = 2, max = 3 } = {}) {
  const tags = new Set(post.data.tags ?? []);
  return allPosts
    .filter((p) => p.id !== post.id)
    .map((p) => {
      const shared = (p.data.tags ?? []).filter((t) => tags.has(t)).length;
      const sameProject =
        post.data.relatedProject && p.data.relatedProject === post.data.relatedProject;
      return { post: p, score: shared + (sameProject ? minShared : 0) };
    })
    .filter(({ score }) => score >= minShared)
    .sort((a, b) => b.score - a.score || b.post.data.date - a.post.data.date)
    .slice(0, max)
    .map(({ post: p }) => p);
}
