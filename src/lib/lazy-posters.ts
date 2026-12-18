/**
 * Video posters load as soon as a <video poster> is parsed, even when the
 * video is far down the page or hidden. Give such videos `data-poster` instead
 * and call this: each poster is set once its video comes within reach of the
 * screen (hidden videos never do). Returns a cleanup function.
 */
export function lazyPosters(root: ParentNode, margin = "800px 0px"): () => void {
  const vids = Array.from(root.querySelectorAll<HTMLVideoElement>("video[data-poster]"));
  if (!("IntersectionObserver" in window)) {
    vids.forEach((v) => (v.poster = v.dataset.poster!));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const v = e.target as HTMLVideoElement;
        v.poster = v.dataset.poster!;
        io.unobserve(v);
      }
    },
    { rootMargin: margin },
  );
  vids.forEach((v) => io.observe(v));
  return () => io.disconnect();
}
