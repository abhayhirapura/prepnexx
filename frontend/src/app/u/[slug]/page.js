import { notFound } from 'next/navigation';
import { backendUrl } from '@/utils/api';

async function getProfile(slug) {
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug)) return null;
  const base = backendUrl();
  const res = await fetch(new URL('/api/developer-hub/public/' + encodeURIComponent(slug), base), {
    cache: 'no-store', signal: AbortSignal.timeout(10000)
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Developer portfolio is temporarily unavailable.');
  return res.json();
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  return profile ? { title: `${profile.displayName} | PrepNexx`, description: profile.headline }
    : { title: 'Portfolio unavailable', robots: { index: false, follow: false } };
}

export default async function PublicProfile({ params }) {
  const { slug } = await params;
  const profile = await getProfile(slug);
  if (!profile) notFound();
  return (
    <article className="mx-auto max-w-3xl space-y-8 p-8">
      <header className="space-y-2">
        <h1 className="text-4xl font-bold">{profile.displayName}</h1>
        {profile.headline && <p className="text-xl text-slate-500">{profile.headline}</p>}
      </header>
      {profile.about && <section><h2 className="mb-2 text-xl font-semibold">About</h2><p className="whitespace-pre-wrap">{profile.about}</p></section>}
      {profile.skills.length > 0 && <section>
        <h2 className="mb-3 text-xl font-semibold">Skills</h2>
        <ul className="flex flex-wrap gap-2">{profile.skills.map((skill, index) => <li className="rounded-full border px-3 py-1" key={index}>{skill}</li>)}</ul>
      </section>}
      {profile.platforms.length > 0 && <section>
        <h2 className="mb-3 text-xl font-semibold">Developer platforms</h2>
        <ul className="space-y-3">{profile.platforms.map(platform => (
          <li key={platform.platform} className="rounded-lg border p-3">
            <a href={platform.url} target="_blank" rel="noreferrer" className="font-semibold text-brand-primary">{platform.platform} · {platform.handle}</a>
            {platform.metrics && <p className="mt-1 text-sm">
              {platform.source === 'manual' ? `${platform.metrics.solved} solved (self-reported)`
                : platform.platform === 'github' ? `${platform.metrics.publicRepositories} public repositories`
                : `${platform.metrics.acceptedInSample} unique accepts in ${platform.metrics.submissionsSampled} sampled submissions`}
            </p>}
          </li>
        ))}</ul>
      </section>}
    </article>
  );
}
