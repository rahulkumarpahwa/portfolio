async function fetchProfile() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/profile`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export async function Education() {
  let data;
  try {
    data = await fetchProfile();
  } catch {
    data = { education: [] };
  }

  const education: Array<{ degree: string; institution: string; years: string; current?: boolean }> =
    data?.education ?? [];

  if (education.length === 0) return null;

  return (
    <section id="education" className="mt-24 mb-20">
      <h2 className="text-3xl font-serif mb-10">Education</h2>
      <div className="relative max-w-2xl mx-auto">
        <div className="absolute left-1/2 top-0 bottom-0 w-[1px] border-border -translate-x-1/2" />
        {education.map((edu, idx) => (
          <div key={idx} className="relative mb-14 pl-12 md:pl-16">
            <div className="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-[#1a1a1a]" />
            <div className="flex flex-col md:flex-row md:items-baseline gap-4">
              <span className="flex-shrink-0 text-xs font-mono text-[#1a1a1a]/50 md:min-w-[150px]">
                {edu.years}
              </span>
              <div className="flex-grow space-y-1">
                <h3 className="text-lg font-semibold text-[#1a1a1a]">
                  {edu.degree}
                </h3>
                <p className="text-sm text-[#1a1a1a]/70">{edu.institution}</p>
                {edu.current && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1a1a1a] bg-[#eaeaea] px-2 py-0.5 rounded">
                    Current
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
