async function fetchIntroduction() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/introduction`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch introduction');
  return res.json();
}

export async function Introduction() {
  let data;
  try {
    data = await fetchIntroduction();
  } catch {
    data = { name: 'Rahul Kumar Pahwa', introduction: '', shortDescription: '', currentInterests: [], additionalInfo: {} };
  }

  return (
    <div className="space-y-6">
      <h1 className="text-4xl md:text-5xl font-serif text-balance leading-tight">
        {data.name}
      </h1>
      <p className="text-lg text-[#1a1a1a]/80 text-balance max-w-xl">
        {data.shortDescription || data.introduction}
      </p>
      <p className="text-[#1a1a1a]/60 leading-relaxed max-w-xl">
        {data.introduction}
      </p>
      {data.currentInterests && data.currentInterests.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          <span className="text-xs font-medium text-[#1a1a1a]/50 uppercase tracking-wider">
            Current interests
          </span>
          {data.currentInterests.map((interest: string) => (
            <span key={interest} className="px-3 py-1.5 rounded-full border border-border text-xs text-[#1a1a1a]/70">
              {interest}
            </span>
          ))}
        </div>
      )}
      {data.additionalInfo && (
        <div className="mt-8 text-sm text-[#1a1a1a]/60 space-y-1">
          {Object.entries(data.additionalInfo).map(([key, value]) => (
            <div key={key} className="flex gap-2">
              <span className="font-medium text-[#1a1a1a]/80">{key}:</span>
              <span>{String(value)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
