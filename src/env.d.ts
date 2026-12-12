/** Latest Medium posts, fetched at build time (vite.config.ts); null when the feed was unreachable. */
declare module 'virtual:medium-posts' {
  const posts: { title: string; url: string; tag: string }[] | null;
  export default posts;
}

/** '/resume.pdf' when public/resume.pdf exists at build time, otherwise ''. */
declare const __RESUME__: string;
