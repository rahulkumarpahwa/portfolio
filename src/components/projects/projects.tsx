import Link from 'next/link';

async function fetchProjects() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'}/api/projects`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error('Failed to fetch projects');
  return res.json();
}

export async function Projects() {
  let data;
  try {
    data = await fetchProjects();
  } catch {
    data = { projects: [] };
  }

  const projects: Array<{
    id: string;
    name: string;
    shortDescription: string;
    detailedDescription: string;
    technologies: string[];
    category: string;
    featured: boolean;
    displayOrder: number;
    githubUrl: string;
    liveUrl: string | null;
  }> = data?.projects ?? [];

  if (projects.length === 0) return null;

  return (
    <section id="projects" className="mt-24 mb-20">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl font-serif">Projects</h2>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projects.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`}>
            <article
              className="group rounded-lg border border-border p-6 hover:border-[#1a1a1a]/50 transition block"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-xs font-mono text-[#1a1a1a]/40 uppercase tracking-wider">
                  {project.category}
                </span>
                {project.featured && (
                  <span className="text-xs font-medium text-[#1a1a1a] bg-[#eaeaea] px-2 py-0.5 rounded">Featured</span>
                )}
              </div>
              <h3 className="text-lg font-semibold text-[#1a1a1a] mb-2 group-hover:underline">{project.name}</h3>
              <p className="text-sm text-[#1a1a1a]/60 mb-4 line-clamp-2">{project.shortDescription}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span key={tech} className="px-2.5 py-1 rounded-md border border-border text-xs text-[#1a1a1a]/60 bg-[#f5f5f5]">
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#1a1a1a]/70 hover:text-[#1a1a1a] flex items-center gap-1 underline"
                >
                  GitHub
                </a>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#1a1a1a]/70 hover:text-[#1a1a1a] flex items-center gap-1 underline"
                  >
                    Live
                  </a>
                )}
              </div>
            </article>
          </Link>
        ))}
      </div>
    </section>
  );
}
