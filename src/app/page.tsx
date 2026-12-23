import { Introduction } from '@/components/home/introduction';
import { Education } from '@/components/home/education';
import { ProtectedVideo } from '@/components/video/protected-video';
import { Projects } from '@/components/projects/projects';
import { Work } from '@/components/work/work';

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section id="home" className="mb-24">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <Introduction />
          <ProtectedVideo
            videoId="introduction"
            title="Personal Introduction"
            description="A brief personal introduction video."
          />
        </div>
      </section>
      <Education />
      <Work />
      <Projects />
    </div>
  );
}
