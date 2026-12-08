import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicHeader, publicPrompts, type SharedPrompt } from '../../public-ui';

export const dynamic = 'force-dynamic';

export default async function SharedPromptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const response = await publicPrompts('/' + encodeURIComponent(id)).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) return <><PublicHeader /><main className="public-main"><p role="status">This prompt is temporarily unavailable.</p></main></>;
  const prompt: SharedPrompt = await response.json();
  return <><PublicHeader /><main className="public-main public-detail">
    <Link href="/community">← Community prompts</Link><h1>{prompt.title}</h1><p>{prompt.description}</p>
    <div className="tags">{[prompt.category, ...prompt.tags].map(tag => <span key={tag}>{tag}</span>)}</div>
    <div className="prompt-detail"><pre>{prompt.content}</pre></div>
    <Link className="public-button" href={`/vault?prompt=${encodeURIComponent(id)}`}>Open in your vault</Link>
  </main></>;
}
