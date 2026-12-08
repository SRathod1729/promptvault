import Link from 'next/link';
import { ArrowRight, Braces, Globe2, LibraryBig, Sparkles } from 'lucide-react';
import { PublicHeader } from './public-ui';

export default function Home() {
  return <>
    <PublicHeader />
    <main className="public-main">
      <section className="landing-hero">
        <div>
          <span className="hero-label"><Sparkles size={16} /> YOUR AI PROMPT LIBRARY</span>
          <h1>Keep the prompts<br />that work.</h1>
          <p>Give your best prompts a home. Organize them in a private vault, or share the ones others can build on.</p>
          <div className="landing-actions"><Link href="/vault" className="public-button">Open your vault <ArrowRight size={16} /></Link><Link href="/community">Explore community</Link></div>
        </div>
        <div className="landing-sample" aria-hidden="true">
          <div className="sample-top"><span className="brand-icon"><Braces size={21} /></span><span>WRITING</span></div>
          <h2>The first-draft editor</h2><p>Turn rough notes into a clear first draft without losing your voice.</p>
          <div className="sample-text">You are my editor. Turn the notes below into a clear first draft for [audience].</div>
          <div className="tags"><span>writing</span><span>editing</span></div>
        </div>
      </section>
      <section className="landing-features" aria-label="PromptVault features">
        {[[LibraryBig, 'Keep your library organized', 'Search by title, filter by tag, and star the prompts you reach for often.'],
          [Globe2, 'Share prompts worth reusing', 'Publish a prompt with a shareable link, or save a private copy of a community prompt.'],
          [Sparkles, 'Take your work with you', 'Export your vault as JSON or download a prompt as PDF or Notion-ready Markdown.']].map(([Icon, title, text]) => {
            const FeatureIcon = Icon as typeof LibraryBig;
            return <article key={String(title)}><FeatureIcon size={22} /><h2>{String(title)}</h2><p>{String(text)}</p></article>;
          })}
      </section>
    </main>
  </>;
}
