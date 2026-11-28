import { siC, siCplusplus, siGit, siGithubactions, siJavascript, siLinux, siMongodb, siMysql, siPython, siUbuntu, type SimpleIcon } from 'simple-icons';
import { Cloud, DoorOpen, Radar, ShieldMinus, Siren, Table2, type LucideIcon } from 'lucide-react';
import { awsLogos } from './awsLogos';

// Brand marks come from Simple Icons; AWS uses its official logo and service icons (awsLogos.ts).
const brands: Record<string, SimpleIcon> = {
  git: siGit,
  githubactions: siGithubactions,
  python: siPython,
  javascript: siJavascript,
  c: siC,
  cplusplus: siCplusplus,
  mongodb: siMongodb,
  mysql: siMysql,
  linux: siLinux,
  ubuntu: siUbuntu,
};

const glyphs: Record<string, LucideIcon> = {
  sql: Table2,
  access: DoorOpen,
  least: ShieldMinus,
  monitor: Radar,
  incident: Siren,
};

export function TechIcon({ icon, size: px = 34 }: { icon: string; size?: number }) {
  const size = `${px / 16}rem`; // grows with the root size on large screens
  const a = awsLogos[icon];
  if (a) {
    // static, bundled SVG markup (no user input)
    return <svg viewBox={`0 0 ${a.w} ${a.h}`} width={size} height={size} aria-hidden focusable="false" dangerouslySetInnerHTML={{ __html: a.body }} />;
  }
  const b = brands[icon];
  if (b) {
    // Very light brand colours (JS yellow, Linux yellow) need the outline colour to stay visible
    const fill = ['F7DF1E', 'FCC624', 'A8B9CC'].includes(b.hex) ? 'var(--navy)' : `#${b.hex}`;
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden focusable="false">
        <path d={b.path} fill={fill} />
      </svg>
    );
  }
  const G = glyphs[icon] ?? Cloud;
  return <G size={size} strokeWidth={2.4} aria-hidden color="var(--navy)" />;
}
