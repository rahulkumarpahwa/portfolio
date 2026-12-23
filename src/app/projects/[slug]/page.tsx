import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { readDataFile } from '@/lib/data';
import { getPublicVideoMetadata } from '@/lib/video-config';
import { ProtectedVideo } from '@/components/video/protected-video';

interface Project {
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
}

interface ProjectsData {
  projects: Project[];
}

async function getProject(slug: string): Promise<Project | null> {
  const data = await readDataFile<ProjectsData>('projects.json');
  if (!data) return null;
  return data.projects.find((p) => p.id === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  return {
    title: `${project.name} — Rahul Kumar Pahwa`,
    description: project.shortDescription,
    openGraph: {
      title: `${project.name} — Rahul Kumar Pahwa`,
      description: project.shortDescription,
      type: 'website',
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  // Check if this project has an architecture video
  const publicVideos = getPublicVideoMetadata();
  const architectureVideo = publicVideos.find(
    (v) => v.id === `${project.id}-architecture`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <nav className="mb-10">
        <Link href="/" className="text-sm text-[#1a1a1a]/60 hover:text-[#1a1a1a] underline">
          ← Back to home
        </Link>
      </nav>

      <article className="space-y-10">
        <div className="flex items-start justify-between mb-4">
          <span className="text-xs font-mono text-[#1a1a1a]/40 uppercase tracking-wider">
            {project.category}
          </span>
          {project.featured && (
            <span className="text-xs font-medium text-[#1a1a1a] bg-[#eaeaea] px-2 py-0.5 rounded">
              Featured
            </span>
          )}
        </div>

        <h1 className="text-4xl font-serif mb-2">{project.name}</h1>
        <p className="text-lg text-[#1a1a1a]/60 mb-6 max-w-3xl">{project.shortDescription}</p>

        <section className="space-y-6">
          <h2 className="text-xl font-semibold">Description</h2>
          <p className="text-[#1a1a1a]/80 leading-relaxed">{project.detailedDescription}</p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Technologies</h2>
          <div className="flex flex-wrap gap-3">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 rounded-full border border-border text-sm text-[#1a1a1a]/70 bg-[#f5f5f5]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {architectureVideo && (
          <section className="border rounded-lg border-border p-6 bg-secondary/30">
            <h2 className="text-xl font-semibold mb-4">Architecture Walkthrough</h2>
            <p className="text-[#1a1a1a]/70 mb-4">
              Watch the architecture walkthrough video for this project. Verification required.
            </p>
            <ProtectedVideo
              videoId={architectureVideo.id}
              title={architectureVideo.title}
              description={architectureVideo.description}
            />
          </section>
        )}

        <section className="space-y-4 pt-6 border-t border-border">
          <h2 className="text-xl font-semibold">Links</h2>
          <div className="flex flex-wrap gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#1a1a1a]/70 hover:text-[#1a1a1a] flex items-center gap-1 underline transition"
            >
              <svg
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-1.201-4.038-1.201-4.038-2.41.17-.53.47-.9.47-.9.47-.9-.43-.3.44-.717-.13-.756.44-.13.84.421 1.485 1.485.41.083 1.06.183 2.22.183 2.22 2.537-2.36 1.797-4.12 1.797-4.12-1.733-1.176.13-1.142.13-1.142.972.266 1.646 1.106 1.646 1.106 1.435 1.646 2.52 1.17 3.148.872.127-.678.546-1.144.944-1.405-3.508-.41-7.22-1.754-7.22-7.85 0-1.733.617-3.148 1.634-4.254-.164-.404-.72-2.03.14-4.242 0 0 1.328-.427 4.35 1.63a11.6 11.6 0 0 1 3.52-.558c2.006 0 3.937.558 5.425 1.557 1.09-.599 2.273-.92 3.465-.92 1.192 0 2.375.321 3.464.92 1.486-1 2.97-1.557 5.425-1.557 1.233 0 2.435.19 3.52.558 3.022-2.058 4.35-1.63 4.35-1.63.86 2.212.304 3.838.14 4.242 1.017 1.106 1.634 2.52 1.634 4.254 0 6.102-3.71 7.442-7.22 7.85.57.505.997 1.444.997 2.641 0 1.908-.015 3.447-.015 3.919 0 .319.217.694.82.577C20.562 21.8 24 17.302 24 12c0-6.627-5.374-12-12-12" />
              </svg>
              GitHub
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-[#1a1a1a]/70 hover:text-[#1a1a1a] flex items-center gap-1 underline transition"
              >
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 19H5V5h7V3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19.64 6.41 14 3z" />
                </svg>
                Live Demo
              </a>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
