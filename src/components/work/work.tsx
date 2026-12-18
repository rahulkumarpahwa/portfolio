async function fetchWork() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/work`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch work experience');
  return res.json();
}

export async function Work() {
  let data;
  try {
    data = await fetchWork();
  } catch {
    data = { work: [] };
  }

  const work: Array<{
    company: string;
    position: string;
    employmentType: string;
    startDate: string;
    endDate: string;
    location: string;
    description: string;
    responsibilities: string[];
    technologies: string[];
    companyWebsite: string;
    isCurrent: boolean;
    displayOrder: number;
  }> = data?.work ?? [];

  if (work.length === 0) return null;

  return (
    <section id="work" className="mt-24 mb-20">
      <h2 className="text-3xl font-serif mb-10">Work Experience</h2>
      <div className="relative max-w-2xl mx-auto">
        <div className="absolute left-1/2 top-0 bottom-0 w-[1px] border-border -translate-x-1/2" />
        {work.map((item, idx) => (
          <div key={idx} className="relative mb-14 pl-12 md:pl-16">
            <div className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-[#1a1a1a]" />
            <div className="flex flex-col md:flex-row md:items-baseline gap-4">
              <span className="flex-shrink-0 text-xs font-mono text-[#1a1a1a]/50 md:min-w-[150px]">
                {item.startDate} — {item.endDate}
              </span>
              <div className="flex-grow space-y-1">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-lg font-semibold text-[#1a1a1a]">{item.position}</h3>
                  {item.isCurrent && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1a1a1a] bg-[#eaeaea] px-2 py-0.5 rounded">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-[#1a1a1a]/80">{item.company}</p>
                <p className="text-sm text-[#1a1a1a]/60">{item.location}</p>
                <p className="text-sm text-[#1a1a1a]/70 mt-1">{item.description}</p>
                {item.responsibilities.length > 0 && (
                  <ul className="mt-2 list-disc list-inside text-sm text-[#1a1a1a]/60 space-y-1">
                    {item.responsibilities.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
                {item.technologies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.technologies.map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-md border border-border text-xs text-[#1a1a1a]/60 bg-[#f5f5f5]">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
