import { Github, Linkedin, Twitter } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';

const YEAR = new Date().getFullYear();

const SOCIALS = [
  { name: 'GitHub', href: 'https://github.com/rahulkumarpahwa', icon: <Github className="w-5 h-5" /> },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/rahulkumarpahwa/', icon: <Linkedin className="w-5 h-5" /> },
  { name: 'X / Twitter', href: 'https://x.com/rahulkumarpahwa', icon: <Twitter className="w-5 h-5" /> },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-background py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="text-sm text-[#1a1a1a]/60">
            <p className="mb-2 italic">
              &apos;My views and opinions expressed on this website are my own and do not represent the views or opinions of any current or former employer or organization.&apos;
            </p>
            <p>
              &copy; {YEAR} Rahul Kumar Pahwa. All rights reserved.
            </p>
          </div>
          <nav className="flex flex-wrap gap-4 text-sm">
            <Tooltip label="Open journal in a new tab" delay={0}>
              <a
                href="https://journal.rahulkumarpahwa.me"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1a1a1a]/70 hover:text-[#1a1a1a] underline"
              >
                Journal
              </a>
            </Tooltip>
            <Tooltip label="llms.txt — LLM-readable site overview" delay={0}>
              <a
                href="/llms.txt"
                className="text-[#1a1a1a]/70 hover:text-[#1a1a1a] underline"
              >
                llms.txt
              </a>
            </Tooltip>
            <Tooltip label="MCP endpoint for AI clients" delay={0}>
              <a
                href="/mcp"
                className="text-[#1a1a1a]/70 hover:text-[#1a1a1a] underline"
              >
                MCP
              </a>
            </Tooltip>
          </nav>
        </div>

        <div className="border-t border-border pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-4">
            {SOCIALS.map((s) => (
              <Tooltip key={s.name} label={s.name} delay={0}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="text-[#1a1a1a]/60 hover:text-[#1a1a1a] transition"
                >
                  {s.icon}
                </a>
              </Tooltip>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-[#1a1a1a]/50">
            <span>API references:</span>
            <a href="/api/projects" className="underline hover:text-[#1a1a1a]">/api/projects</a>
            <span className="mx-1">·</span>
            <a href="/api/work" className="underline hover:text-[#1a1a1a]">/api/work</a>
            <span className="mx-1">·</span>
            <a href="/api/profile" className="underline hover:text-[#1a1a1a]">/api/profile</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
