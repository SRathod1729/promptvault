import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PublicHeader, publicPrompts, type SharedPrompt } from '../public-ui';

export const dynamic = 'force-dynamic';

export default async function Community() {
  const response = await publicPrompts().catch(() => null);
  const prompts: SharedPrompt[] = response?.ok ? await response.json() : [];
  return <><PublicHeader /><main className="public-main public-library">
    <h1>Community prompts</h1><p>Browse prompts shared by the PromptVault community.</p>
    {!response?.ok ? <p role="status">The community library is temporarily unavailable.</p> :
      !prompts.length ? <p>No prompts have been shared yet.</p> :
      <div className="grid">{prompts.map(prompt => <article className="card public-card" key={prompt.id}>
        <span className="category-name">{prompt.category}</span>
        <Link className="card-title" href={`/community/${prompt.id}`}>{prompt.title} <ArrowUpRight size={16} /></Link>
        <p className="description">{prompt.description}</p>
        <div className="tags">{prompt.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
      </article>)}</div>}
  </main></>;
}
