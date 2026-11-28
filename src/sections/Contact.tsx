import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Loader2, Lock, Mail, MapPin, Send, Shield } from 'lucide-react';
import { Github, Linkedin, Medium, Pexels, Unsplash } from '../components/BrandIcons';
import { contact, site } from '../data/profile';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal } from '../components/Reveal';
import { Polaroid } from '../components/Avatar';
import { Lottie } from '../components/Lottie';
import { Arrow, Heart, Sparkle, SpeechBubble, Star } from '../components/Doodles';
import { Divider } from '../components/Divider';
import { AnimeSticker } from '../components/AnimeSticker';

type Fields = { name: string; email: string; subject: string; message: string };
const empty: Fields = { name: '', email: '', subject: '', message: '' };

function validate(f: Fields) {
  const e: Partial<Record<keyof Fields, string>> = {};
  if (f.name.trim().length < 2) e.name = 'Please tell me your name (at least 2 letters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'That email address does not look quite right.';
  if (f.subject.trim().length < 3) e.subject = 'Add a short subject (at least 3 characters).';
  if (f.message.trim().length < 10) e.message = 'Your message needs at least 10 characters.';
  return e;
}

const inputCls =
  'w-full rounded-2xl border-[2.5px] border-border bg-surface px-4 py-3 text-ink placeholder:text-ink-soft/60 transition-shadow focus:shadow-[4px_4px_0_var(--purple)] focus:outline-none aria-[invalid=true]:border-coral';

export function Contact() {
  const [f, setF] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const honeypot = useRef<HTMLInputElement>(null);
  const startedAt = useRef(performance.now());

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (sending) return;
    setFailure('');
    const e = validate(f);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`c-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...f,
          website: honeypot.current?.value ?? '',
          // measured here with the monotonic clock, so a wrong device clock cannot matter
          elapsedMs: Math.round(performance.now() - startedAt.current),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fields?: Partial<Record<keyof Fields, string>>;
      };
      if (res.ok && data.ok) {
        setSent(true);
        setF(empty);
        return;
      }
      if (data.fields) setErrors(data.fields);
      setFailure(data.error ?? 'Something went wrong. Please try again.');
    } catch {
      setFailure('Could not reach the server. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const field = (k: keyof Fields, label: string, type = 'text', placeholder = '') => (
    <div>
      <label htmlFor={`c-${k}`} className="mb-1.5 block text-sm font-extrabold">
        {label}
      </label>
      {k === 'message' ? (
        <textarea
          id={`c-${k}`}
          rows={5}
          value={f[k]}
          placeholder={placeholder}
          onChange={(e) => setF({ ...f, [k]: e.target.value })}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? `c-${k}-err` : undefined}
          className={`${inputCls} resize-y`}
        />
      ) : (
        <input
          id={`c-${k}`}
          type={type}
          value={f[k]}
          placeholder={placeholder}
          autoComplete={k === 'email' ? 'email' : k === 'name' ? 'name' : 'off'}
          onChange={(e) => setF({ ...f, [k]: e.target.value })}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? `c-${k}-err` : undefined}
          className={inputCls}
        />
      )}
      <AnimatePresence>
        {errors[k] && (
          <motion.p id={`c-${k}-err`} className="mt-1.5 text-sm font-bold text-coral" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {errors[k]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );

  const infos: {
    icon: typeof Mail;
    label: string;
    value: string;
    href?: string;
    color: string;
  }[] = [
    {
      icon: Mail,
      label: 'Email',
      value: 'Send a message with the form',
      href: '#c-name',
      color: 'var(--light-blue)',
    },
    {
      icon: MapPin,
      label: 'Based in',
      value: site.location,
      color: 'var(--pink)',
    },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section"
      style={{
        background: 'linear-gradient(180deg, var(--bg-blue), var(--bg-lav))',
      }}
    >
      <Divider color="var(--bg)" variant="zigzag" />
      <Heart className="absolute left-[8%] top-28 hidden h-8 w-8 text-pink motion-safe:animate-float lg:block" />
      <Star className="absolute right-[10%] top-36 hidden h-9 w-9 text-lime motion-safe:animate-wiggle lg:block" />
      <div aria-hidden className="pointer-events-none absolute -left-20 top-4 z-0 w-[min(38.75rem,90vw)] opacity-80">
        <Lottie name="sakura-fall" speed={0.5} className="aspect-video w-full" />
      </div>
      <div className="container-x">
        <SectionHeading eyebrow="say hello!" title={contact.heading} highlight="AWESOME!" id="contact-title" />
        <Reveal className="-mt-8 mb-12 text-center text-lg text-ink-soft">
          <p className="mx-auto max-w-2xl">{contact.subtitle}</p>
        </Reveal>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] [&>*]:min-w-0">
          {/* left: illustration + cards */}
          <div>
            <Reveal className="relative mx-auto w-full max-w-sm">
              <Polaroid
                crop="portrait"
                aspect="2 / 2.6"
                imgClass="object-top"
                tilt={3}
                caption="say hi, I wave back"
                tape="var(--lime)"
                className="mx-auto w-[min(15.625rem,64vw)]"
              />
              <div className="absolute -left-1 bottom-6 w-24 sm:-left-10 sm:w-36 lg:left-0 xl:-left-12">
                <SpeechBubble className="mb-6 ml-6 w-24 rotate-[-6deg]">
                  <span className="font-hand text-xl font-bold leading-none">hi hi!</span>
                </SpeechBubble>
                <Lottie name="astronaut-boy" className="aspect-square w-full" label="A cheerful anime astronaut boy riding a rocket" />
              </div>
              <Arrow className="absolute -right-2 top-10 hidden h-14 w-16 rotate-[100deg] text-ink-soft lg:block" />
            </Reveal>

            <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
              {infos.map(({ icon: I, label, value, href, color }, i) => (
                <motion.li
                  key={label}
                  className="sticker-sm flex items-center gap-3 p-4"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -4 }}
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#25354D] text-[#25354D]" style={{ background: color }}>
                    <I size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-extrabold uppercase tracking-widest text-ink-soft">{label}</span>
                    {href ? (
                      <a href={href} className="block py-0.5 font-extrabold leading-snug hover:text-purple [[data-theme=dark]_&]:hover:text-lime">
                        {value}
                      </a>
                    ) : (
                      <span className="block break-words font-extrabold leading-snug">{value}</span>
                    )}
                  </span>
                </motion.li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              {site.links.github ? (
                <a className="chip hover:bg-lime" href={site.links.github} target="_blank" rel="noreferrer">
                  <Github size={14} /> GitHub
                </a>
              ) : (
                <span className="chip opacity-60" title="Placeholder: add a GitHub URL in src/data/profile.ts">
                  <Github size={14} /> GitHub · placeholder
                </span>
              )}
              {site.links.linkedin ? (
                <a className="chip hover:bg-lime" href={site.links.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={14} /> LinkedIn
                </a>
              ) : (
                <span className="chip opacity-60" title="Placeholder: add a LinkedIn URL in src/data/profile.ts">
                  <Linkedin size={14} /> LinkedIn · placeholder
                </span>
              )}
              <a className="chip !bg-lime !text-charcoal transition-transform hover:-translate-y-0.5" href={site.links.tryhackme} target="_blank" rel="noreferrer">
                <Shield size={14} /> TryHackMe
              </a>
              {[
                { href: site.links.medium, label: 'Medium', I: Medium },
                { href: site.links.unsplash, label: 'Unsplash', I: Unsplash },
                { href: site.links.pexels, label: 'Pexels', I: Pexels },
              ].map(({ href, label, I }) => (
                <a key={label} className="chip hover:bg-lime" href={href} target="_blank" rel="noreferrer">
                  <I size={14} /> {label}
                </a>
              ))}
            </div>
          </div>

          {/* right: contact form, delivered by /api/contact */}
          <Reveal x={30} y={0} className="mt-14 lg:mt-0">
            <div className="sticker relative p-6 md:p-9">
              <Sparkle className="absolute -right-3 -top-4 h-9 w-9 text-lime" />
              <AnimeSticker name="panda-wave" caption="slide into my inbox" className="absolute -right-2 -top-24 z-10 sm:-right-6" size="h-20 w-20" tilt={6} />
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="sent"
                    className="flex flex-col items-center py-6 text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    role="status"
                  >
                    <Lottie name="mail-sent" loop={false} className="h-44 w-44" />
                    <h3 className="display mt-2 text-2xl">Message sent!</h3>
                    <p className="mt-3 max-w-sm text-ink-soft">Thanks for reaching out. Your message is in my inbox and I will reply to your email soon.</p>
                    <button
                      type="button"
                      className="btn btn-ghost mt-6"
                      onClick={() => {
                        startedAt.current = performance.now();
                        setSent(false);
                      }}
                    >
                      Write another
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={onSubmit} noValidate className="relative space-y-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {/* spam trap: hidden from people, bots fill it in */}
                    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                      <label htmlFor="c-website">Website</label>
                      <input ref={honeypot} id="c-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {field('name', 'Name', 'text', 'Your name')}
                      {field('email', 'Email', 'email', 'you@example.com')}
                    </div>
                    {field('subject', 'Subject', 'text', 'What is it about?')}
                    {field('message', 'Message', 'text', 'Tell me about your idea…')}
                    <AnimatePresence>
                      {failure && (
                        <motion.p
                          role="alert"
                          className="flex items-start gap-2 rounded-2xl border-2 border-coral bg-coral/15 px-4 py-3 text-sm font-bold"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-coral" /> {failure}
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <div className="flex flex-wrap items-center gap-4">
                      <button type="submit" className="btn btn-primary group w-full disabled:cursor-wait disabled:opacity-70 sm:w-auto" disabled={sending} aria-busy={sending}>
                        {sending ? (
                          <>
                            Sending <Loader2 size={17} className="animate-spin" />
                          </>
                        ) : (
                          <>
                            Send message <Send size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-1" />
                          </>
                        )}
                      </button>
                      <p className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
                        <Lock size={13} /> Sent securely to my inbox. Your email is only used to reply.
                      </p>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
