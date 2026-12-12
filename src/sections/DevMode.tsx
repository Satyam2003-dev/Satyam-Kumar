import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { CheckCircle2, Cloud, GitCommitHorizontal, GraduationCap, Hammer, KeyRound, Rocket, ShieldCheck, TerminalSquare, TestTube2 } from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { scrollToId } from '../hooks/smoothScroll';
import { useTheme } from '../hooks/theme';
import { site } from '../data/profile';
import { BgVideo } from '../components/BgVideo';
import { Divider } from '../components/Divider';
import nightFallback from '../assets/images/scenes/mountains.webp';

// Everything typed here comes from the resume.
const code = `const satyam = {
  role: "DevOps Engineer @ Kimbal",
  focus: ["cloud security", "IAM & least privilege", "CI/CD security"],
  stack: ["AWS", "Linux", "GitHub Actions", "Python"],
  studying: "MS in AI & Cyber Security @ IIT Patna",
  tryhackme: "top 1%",
  motto: "Creating. Building. Securing.",
};

export default satyam;`;

/** Tiny syntax colouring for the editor (strings, keys, keywords, punctuation). */
function highlight(src: string) {
  const out: { t: string; c: string }[] = [];
  const re = /("[^"]*"?)|(\b(?:const|export|default)\b)|([a-z]+)(?=:)|([{}[\],;:=])|([^"{}[\],;:=]+?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m[1]) out.push({ t: m[1], c: 'var(--syn-str)' });
    else if (m[2]) out.push({ t: m[2], c: 'var(--syn-kw)' });
    else if (m[3]) out.push({ t: m[3], c: 'var(--syn-key)' });
    else if (m[4]) out.push({ t: m[4], c: 'var(--syn-punct)' });
    else out.push({ t: m[5] ?? m[0], c: 'var(--syn-text)' });
  }
  return out;
}

function Editor() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? code.length : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setN((v) => (v >= code.length ? (clearInterval(t), v) : v + 2)), 22);
    return () => clearInterval(t);
  }, [inView, reduce]);

  const shown = code.slice(0, n);
  const lines = shown.split('\n');
  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] shadow-[6px_6px_0_var(--shadow)] backdrop-blur">
      <div className="flex items-center gap-2 border-b-2 border-[var(--win-line)] bg-[var(--win-bar)] px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-coral" />
        <span className="h-3 w-3 rounded-full bg-[#FFC800]" />
        <span className="h-3 w-3 rounded-full bg-lime" />
        <span className="ml-3 rounded-t-md border-x-2 border-t-2 border-[var(--win-line)] bg-[var(--win-bg)] px-3 py-0.5 font-mono text-xs text-[var(--dm-ink)]">satyam.ts</span>
        <span className="px-2 font-mono text-xs text-[var(--dm-soft)]">pipeline.yml</span>
      </div>
      <pre className="min-h-[18.75rem] overflow-hidden whitespace-pre-wrap break-words p-4 font-mono text-[0.85rem] leading-relaxed sm:text-sm" aria-label="satyam.ts: a short profile written as code">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="flex">
              <span className="mr-4 w-5 shrink-0 select-none text-right text-[var(--code-ln)]">{i + 1}</span>
              <span className="min-w-0 whitespace-pre-wrap break-words">
                {highlight(line).map((p, k) => (
                  <span key={k} style={{ color: p.c }}>
                    {p.t}
                  </span>
                ))}
                {i === lines.length - 1 && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[var(--term-prompt)] motion-safe:animate-pulse" />}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

const session: { cmd: string; out: string[] }[] = [
  { cmd: 'whoami', out: ['satyam · devops engineer @ kimbal'] },
  { cmd: 'cat ~/now.txt', out: ['MS in AI & Cyber Security, IIT Patna (Sep 2026 – present)'] },
  { cmd: 'ls ~/stack', out: ['aws  ec2  s3  iam  linux  ubuntu  github-actions  git  python  mongodb  mysql'] },
  { cmd: 'cat ~/certs/tryhackme', out: ['SOC Level 1 · DevSecOps · Security Engineer · AI Security'] },
  { cmd: './ship.sh', out: ['✓ build   ✓ secret-scan   ✓ tests   ✓ deploy', 'shipped securely'] },
];

type Line = { cmd: string; out: string[] };

const HELP = [
  'help              this list',
  'whoami            who runs this terminal',
  'ls                what is in here',
  'cat about.txt     a short bio',
  'skills            the stack',
  'projects          jump to my projects',
  'contact           jump to the contact form',
  'socials           where to find me',
  'theme             switch light / dark',
  'sudo hire satyam  you know you want to',
  'clear             clean the screen',
];

/** Answers a typed command. Side effects (scrolling, theme) happen here too. */
function run(input: string, toggleTheme: () => void): string[] | 'clear' {
  const [cmd, ...args] = input.trim().split(/\s+/);
  const arg = args.join(' ');
  switch (cmd.toLowerCase()) {
    case '':
      return [];
    case 'help':
    case '?':
      return HELP;
    case 'whoami':
      return [session[0].out[0]];
    case 'ls':
      return ['about.txt  now.txt  stack/  certs/  projects/  ship.sh'];
    case 'cat':
      if (/about/.test(arg)) return ['DevOps engineer who likes shipping things securely.', 'Cloud, CI/CD, least privilege, and anime on weekends.'];
      if (/now/.test(arg)) return session[1].out;
      if (!arg) return ['cat: which file? try: cat about.txt'];
      return [`cat: ${arg}: no such file. try: ls`];
    case 'skills':
    case 'stack':
      return session[2].out;
    case 'certs':
      return session[3].out;
    case 'projects':
      setTimeout(() => scrollToId('projects'), 500);
      return ['opening projects/ …'];
    case 'contact':
    case 'hire':
      setTimeout(() => scrollToId('contact'), 500);
      return ['opening the contact form …'];
    case 'socials':
      return [`github    ${site.links.github}`, `linkedin  ${site.links.linkedin}`, `medium    ${site.links.medium}`].filter((l) => !l.endsWith(' '));
    case 'theme':
      toggleTheme();
      return ['theme switched ✓'];
    case 'sudo':
      if (/^hire\s+satyam/i.test(arg)) {
        setTimeout(() => scrollToId('contact'), 1200);
        return ['[sudo] password for recruiter: ********', '✓ access granted. excellent choice.', 'opening the contact form …'];
      }
      return ['nice try. this incident will be reported 👀'];
    case 'rm':
      return ['permission denied: least privilege is a lifestyle'];
    case 'hack':
      return ['ethical hacking only. see you on tryhackme.com'];
    case 'exit':
      return ['logout? never. type help'];
    case 'echo':
      return [arg];
    case 'date':
      return [new Date().toString()];
    case 'clear':
      return 'clear';
    default:
      return [`command not found: ${cmd}. type help`];
  }
}

function Terminal() {
  const ref = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const reduce = useReducedMotion();
  const { toggle } = useTheme();
  const [step, setStep] = useState(reduce ? session.length : 0);
  // after the scripted session the visitor can type: their commands are kept here
  const [typed, setTyped] = useState<Line[]>([]);
  const [value, setValue] = useState('');
  const [cleared, setCleared] = useState(0); // lines hidden by `clear`
  const history = useRef<string[]>([]);
  const back = useRef(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setStep((s) => (s >= session.length ? (clearInterval(t), s) : s + 1)), 1100);
    return () => clearInterval(t);
  }, [inView, reduce]);

  // keep the newest line in view, inside the terminal only (never the page)
  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [typed, step]);

  const ready = step >= session.length;
  const all = [...session.slice(0, step), ...typed];
  const lines = all.slice(cleared);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = value;
    setValue('');
    if (cmd.trim()) history.current.push(cmd);
    back.current = 0;
    const out = run(cmd, toggle);
    if (out === 'clear') {
      setCleared(all.length);
      return;
    }
    setTyped((t) => [...t, { cmd, out }]);
  };

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] shadow-[6px_6px_0_var(--shadow)] backdrop-blur">
      <div className="flex items-center gap-2 border-b-2 border-[var(--win-line)] bg-[var(--win-bar)] px-4 py-2">
        <span className="h-3 w-3 rounded-full bg-coral" />
        <span className="h-3 w-3 rounded-full bg-[#FFC800]" />
        <span className="h-3 w-3 rounded-full bg-lime" />
        <span className="ml-2 font-mono text-xs text-[var(--dm-soft)]">satyam@portfolio: ~</span>
        {ready && <span className="ml-auto font-mono text-[0.78rem] font-bold text-[var(--term-prompt)]">type help ↵</span>}
      </div>
      <div
        ref={screen}
        data-lenis-prevent
        onClick={() => input.current?.focus({ preventScroll: true })}
        className="h-[18.75rem] space-y-2 overflow-y-auto break-words p-4 font-mono text-[0.85rem] leading-relaxed sm:text-sm"
      >
        <div role="log" aria-label="Terminal session" aria-live="polite" className="space-y-2">
          {lines.map((s, i) => (
            <motion.div key={cleared + i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <p>
                <span className="text-[var(--term-prompt)]">❯</span> <span className="font-bold text-[var(--dm-ink)]">{s.cmd}</span>
              </p>
              {s.out.map((o, k) => (
                <p key={k} className="whitespace-pre-wrap text-[var(--term-out)]">
                  {o}
                </p>
              ))}
            </motion.div>
          ))}
        </div>
        {ready ? (
          <form onSubmit={submit} className="flex items-center gap-2">
            <span className="text-[var(--term-prompt)]">❯</span>
            <label htmlFor="term-input" className="sr-only">
              Type a terminal command, for example help
            </label>
            <input
              ref={input}
              id="term-input"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                // ↑ / ↓ walk through earlier commands, like a real shell
                const h = history.current;
                if (e.key === 'ArrowUp' && h.length) {
                  e.preventDefault();
                  back.current = Math.min(back.current + 1, h.length);
                  setValue(h[h.length - back.current]);
                } else if (e.key === 'ArrowDown' && back.current) {
                  e.preventDefault();
                  back.current -= 1;
                  setValue(back.current ? h[h.length - back.current] : '');
                }
              }}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="send"
              placeholder="type help"
              className="min-w-0 flex-1 bg-transparent font-bold text-[var(--dm-ink)] caret-[var(--term-prompt)] outline-none placeholder:font-normal placeholder:text-[var(--code-ln)] max-sm:text-base"
            />
          </form>
        ) : (
          <p>
            <span className="text-[var(--term-prompt)]">❯</span> <span className="inline-block h-4 w-2 translate-y-0.5 bg-[var(--term-prompt)] motion-safe:animate-pulse" />
          </p>
        )}
      </div>
    </div>
  );
}

const stages = [
  { icon: GitCommitHorizontal, label: 'Commit', note: 'push to main' },
  { icon: Hammer, label: 'Build', note: 'GitHub Actions' },
  { icon: KeyRound, label: 'Secret scan', note: 'no keys in code' },
  { icon: TestTube2, label: 'Test', note: 'checks must pass' },
  { icon: Rocket, label: 'Deploy', note: 'least-privilege role' },
];

function Pipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-80px' });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(reduce ? stages.length : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const t = setInterval(() => setActive((a) => (a >= stages.length ? 0 : a + 1)), 1000);
    return () => clearInterval(t);
  }, [inView, reduce]);

  return (
    <div ref={ref} className="rounded-2xl border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] p-6 shadow-[5px_5px_0_var(--shadow)] backdrop-blur md:p-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <h3 className="display text-xl text-[var(--dm-ink)] md:text-2xl">Security built into the pipeline</h3>
        <p className="text-sm font-semibold text-[var(--dm-soft)]">CI/CD on GitHub Actions, with checks before every deploy.</p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-5">
        {stages.map((s, i) => {
          const done = i < active;
          const current = i === active && !reduce;
          const I = done ? CheckCircle2 : s.icon;
          return (
            <li
              key={s.label}
              className={`flex items-center gap-3 rounded-xl border-2 px-3 py-3 transition-colors duration-300 ${done ? 'border-lime/70 bg-lime/10' : current ? 'border-[var(--dm-soft)]' : 'border-[var(--win-line)]'}`}
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${done ? 'bg-lime text-charcoal' : 'bg-[var(--stage-idle)] text-[var(--dm-ink)]'}`}>
                <I size={20} />
              </span>
              <span className="min-w-0">
                <span className="block font-extrabold leading-tight text-[var(--dm-ink)]">{s.label}</span>
                <span className="block text-xs font-bold text-[var(--dm-soft)]">{s.note}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const pillars = [
  { icon: Cloud, title: 'Cloud security', text: 'AWS EC2, S3 and IAM, kept tidy and safe with least privilege.', tone: 'var(--sky)' },
  { icon: ShieldCheck, title: 'DevSecOps', text: 'Security checks inside CI/CD, so a safe release is the default.', tone: 'var(--lime)' },
  { icon: TerminalSquare, title: 'Automation', text: 'Linux, Python and GitHub Actions for the repetitive parts.', tone: 'var(--pink)' },
  { icon: GraduationCap, title: 'Always learning', text: 'MS in AI & Cyber Security at IIT Patna. Top 1% on TryHackMe.', tone: 'var(--lav)' },
];

function Pillars() {
  return (
    <ul className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {pillars.map(({ icon: I, title, text, tone }) => (
        <li key={title} className="rounded-2xl border-[2.5px] border-[var(--win-line)] bg-[var(--win-bg)] p-5 shadow-[5px_5px_0_var(--shadow)] backdrop-blur">
          <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-[var(--win-line)] text-charcoal" style={{ background: tone }}>
            <I size={22} />
          </span>
          <h3 className="mt-4 text-lg font-extrabold text-[var(--dm-ink)]">{title}</h3>
          <p className="mt-1 text-[0.95rem] font-semibold leading-relaxed text-[var(--dm-soft)]">{text}</p>
        </li>
      ))}
    </ul>
  );
}

export function DevMode() {
  return (
    <section id="devmode" aria-labelledby="dev-title" className="section relative overflow-clip bg-[var(--dm-bg)] text-[var(--dm-ink)] transition-colors duration-500">
      <BgVideo src="/media/sakura-night.mp4" fallback={nightFallback} />
      <div aria-hidden className="absolute inset-0 transition-colors duration-500" style={{ background: 'linear-gradient(180deg, var(--dm-veil-strong), var(--dm-veil) 45%, var(--dm-veil-strong) 86%, var(--dm-end) 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
        {[
          ['8%', '62%', '0s'],
          ['14%', '90%', '-2.4s'],
          ['32%', '78%', '-4.8s'],
          ['48%', '55%', '-1.2s'],
        ].map(([top, left, delay]) => (
          <span key={top + left} className="shooting-star" style={{ top, left, animationDelay: delay }} />
        ))}
        {['{ }', '</>', '$_', '#!', '::', '&&', '=>', '[ ]', '//', '0x'].map((g, i) => (
          <span
            key={g}
            className="code-float"
            style={{ left: `${6 + i * 9.5}%`, animationDelay: `${-i * 1.6}s`, fontSize: `${14 + (i % 3) * 6}px`, color: ['#A6FF00', '#FF6FB1', '#00A6FF', '#8C5CFF'][i % 4] }}
          >
            {g}
          </span>
        ))}
      </div>
      <Divider color="var(--s-about-b)" variant="wave" />
      <div className="container-x relative">
        <SectionHeading eyebrow="dev mode: on" title="HOW I ACTUALLY WORK" highlight="WORK" id="dev-title" />
        <Pillars />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] [&>*]:min-w-0">
          <Editor />
          <Terminal />
        </div>
        <div className="mt-6">
          <Pipeline />
        </div>
      </div>
    </section>
  );
}
