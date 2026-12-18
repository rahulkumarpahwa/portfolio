'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Tooltip } from '@/components/ui/tooltip';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const NAV_ITEMS = [
  { key: 'Home', href: '#', shortcut: 'Alt + 1', id: 'home' },
  { key: 'Work', href: '#work', shortcut: 'Alt + 2', id: 'work' },
  { key: 'Projects', href: '#projects', shortcut: 'Alt + 3', id: 'projects' },
  {
    key: 'Journal',
    href: 'https://journal.rahulkumarpahwa.me',
    shortcut: 'Alt + 4',
    id: 'journal',
    external: true,
  },
  { key: 'About', href: '/about', shortcut: 'Alt + 5', id: 'about' },
  { key: 'Generate Code', href: '/generate-code', shortcut: 'Alt + 6', id: 'generate-code' },
];

const SECTION_OFFSET = 80;

export function Header() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string | null>(null);

  React.useEffect(() => {
    function handleScroll() {
      const sections = ['home', 'work', 'projects'];
      let found: string | null = null;
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= SECTION_OFFSET && rect.bottom >= SECTION_OFFSET) {
            found = id;
          }
        }
      }
      setActiveSection(found);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  React.useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      // Ignore when typing in editable elements
      if (
        e.target &&
        (e.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')
      ) {
        return;
      }
      if (!e.altKey) return;

      const digit = e.key;
      if (digit >= '1' && digit <= '6') {
        e.preventDefault();
        const item = NAV_ITEMS[Number(digit) - 1];
        if (!item) return;
        if (item.external) {
          window.open(item.href, '_blank', 'noopener,noreferrer');
        } else if (item.href.startsWith('/')) {
          window.location.assign(item.href);
        } else {
          const el = document.getElementById(item.href.slice(1));
          if (el) {
            setIsOpen(false);
            window.scrollTo({ top: el.offsetTop - SECTION_OFFSET, behavior: 'smooth' });
          }
        }
      }
    }
    document.addEventListener('keydown', handleKeydown);
    return () => document.removeEventListener('keydown', handleKeydown);
  }, []);

  const isActive = (href: string) => {
    if (href.startsWith('http')) return false;
    if (href === '#') return pathname === '/' || pathname === '';
    return pathname === href;
  };

  const isSectionActive = (id: string) => activeSection === id;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <span className="text-[#1a1a1a]">rkp.</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active =
                item.external
                  ? false
                  : item.href.startsWith('#')
                    ? isSectionActive(item.id)
                    : isActive(item.href);
              return (
                <Tooltip key={item.key} label={`${item.key} (${item.shortcut})`} delay={0}>
                  <Link
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (item.external) {
                        window.open(item.href, '_blank', 'noopener,noreferrer');
                        e.preventDefault();
                      } else if (item.href.startsWith('#')) {
                        e.preventDefault();
                        const el = document.getElementById(item.href.slice(1));
                        if (el) {
                          setIsOpen(false);
                          window.scrollTo({ top: el.offsetTop - SECTION_OFFSET, behavior: 'smooth' });
                        }
                      }
                    }}
                    className={`text-sm font-medium transition-colors ${
                      active
                        ? 'text-[#1a1a1a] underline underline-offset-4 decoration-[#1a1a1a] decoration-2'
                        : 'text-[#1a1a1a]/70 hover:text-[#1a1a1a]'
                    }`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.key}
                    <span className="ml-1 text-xs text-[#1a1a1a]/40 underline decoration-[#1a1a1a]/20">
                      {item.shortcut.replace('Alt + ', '⌥')}
                    </span>
                  </Link>
                </Tooltip>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              className="md:hidden p-2 text-[#1a1a1a] hover:bg-secondary rounded-md"
              onClick={() => setIsOpen((o) => !o)}
              aria-label="Open menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md p-4">
          <nav className="space-y-2" aria-label="Mobile menu">
            {NAV_ITEMS.map((item) => (
              <Tooltip key={item.key} label={`${item.key} (${item.shortcut})`} delay={0}>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    if (item.external) {
                      window.open(item.href, '_blank', 'noopener,noreferrer');
                    } else if (item.href.startsWith('/')) {
                      window.location.assign(item.href);
                    } else {
                      const el = document.getElementById(item.href.slice(1));
                      if (el) {
                        window.scrollTo({ top: el.offsetTop - SECTION_OFFSET, behavior: 'smooth' });
                      }
                    }
                  }}
                  className="w-full text-left py-2.5 text-sm font-medium text-[#1a1a1a]/80 hover:text-[#1a1a1a] hover:bg-secondary rounded-md transition"
                  aria-label={`${item.key} ${item.shortcut}`}
                >
                  {item.key}
                  <span className="ml-2 text-xs text-[#1a1a1a]/30">{item.shortcut}</span>
                </button>
              </Tooltip>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
