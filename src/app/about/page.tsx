import Link from 'next/link';
import { Github, Linkedin, Twitter, Mail, Globe } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';

async function fetchProfile() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/profile`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export const metadata = {
  title: 'About — Rahul Kumar Pahwa',
  description: 'About Rahul Kumar Pahwa — Full Stack Web Developer',
};

export default async function AboutPage() {
  let data;
  try {
    data = await fetchProfile();
  } catch {
    data = {
      name: 'Rahul Kumar Pahwa',
      title: 'Full Stack Web Developer',
      biography: '',
      location: '',
      email: 'rahul@rahulkumarpahwa.me',
      website: '',
      journal: '',
      social: { x: '', linkedin: '', github: '' },
      skills: [],
      education: [],
    };
  }

  const socials = [
    { name: 'X / Twitter', href: data.social?.x, icon: <Twitter className="w-5 h-5" /> },
    { name: 'LinkedIn', href: data.social?.linkedin, icon: <Linkedin className="w-5 h-5" /> },
    { name: 'GitHub', href: data.social?.github, icon: <Github className="w-5 h-5" /> },
    { name: 'Email', href: `mailto:${data.email}`, icon: <Mail className="w-5 h-5" />, external: false },
    { name: 'Website', href: data.website, icon: <Globe className="w-5 h-5" /> },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="mb-10">
        <Link href="/" className="text-sm text-[#1a1a1a]/60 hover:text-[#1a1a1a] underline">
          ← Back to home
        </Link>
      </nav>
      <h1 className="text-4xl font-serif mb-6">About</h1>
      <p className="text-lg text-[#1a1a1a]/80 mb-8 max-w-2xl">
        {data.biography || `I'm ${data.name}, a ${data.title}.`}
      </p>

      <div className="grid lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-4">Contact</h2>
            <ul className="space-y-4">
              {[{ name: 'Location', value: data.location, icon: <Globe className="w-5 h-5" /> },
                { name: 'Email', value: data.email, icon: <Mail className="w-5 h-5" /> },
                { name: 'Website', value: data.website, icon: <Globe className="w-5 h-5" /> },
                { name: 'Journal', value: data.journal, icon: <Globe className="w-5 h-5" /> }].filter((i) => i.value).map((item) => (
                <li key={item.name} className="flex items-start gap-3">
                  {item.icon}
                  <div>
                    {item.name === 'Email' ? (
                      <a href={`mailto:${data.email}`} className="text-[#1a1a1a]/80 hover:text-[#1a1a1a] underline">
                        {item.value}
                      </a>
                    ) : item.value.startsWith('http') ? (
                      <a
                        href={item.value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1a1a1a]/80 hover:text-[#1a1a1a] underline"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <span className="text-[#1a1a1a]/80">{item.value}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Social</h2>
            <div className="flex flex-wrap gap-4">
              {socials.filter((s) => s.href).map((s) => (
                <Tooltip key={s.name} label={`${s.name} — opens in a new tab`} delay={0}>
                  <a
                    href={s.href}
                    target={s.external !== false ? '_blank' : undefined}
                    rel={s.external !== false ? 'noopener noreferrer' : undefined}
                    className="w-10 h-10 rounded-lg border border-border flex items-center justify-center text-[#1a1a1a]/70 hover:text-[#1a1a1a] hover:bg-[#eaeaea] transition"
                    aria-label={s.name}
                  >
                    {s.icon}
                  </a>
                </Tooltip>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-4">Education</h2>
            <ul className="space-y-4">
              {(data.education ?? []).map((edu: { degree: string; institution: string; years: string; current?: boolean }, i: number) => (
                <li key={i} className="text-sm text-[#1a1a1a]/80">
                  <p className="font-semibold">{edu.degree}</p>
                  <p>{edu.institution}</p>
                  <p className="text-[#1a1a1a]/50">{edu.years}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Skills</h2>
            <div className="flex flex-wrap gap-3">
              {(data.skills ?? []).map((skill: string) => (
                <span key={skill} className="px-3 py-1.5 rounded-full border border-border text-sm text-[#1a1a1a]/70">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
