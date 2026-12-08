import { Braces, LockKeyhole } from 'lucide-react';
import Link from 'next/link';

export function PublicHeader() {
  return <header className="public-header">
    <div className="public-nav">
      <Link href="/" className="brand"><span className="brand-icon"><Braces size={21} /></span>Prompt<span>Vault</span></Link>
      <nav aria-label="Main navigation">
        <Link href="/community">Community</Link><Link href="/vault" className="public-button">Open vault</Link>
      </nav>
    </div>
  </header>;
}

export function AuthSetup() {
  return <><PublicHeader /><main className="setup">
    <div className="empty"><LockKeyhole size={28} /><h1>Sign-in setup required</h1>
      <p>This instance needs a Clerk publishable key and secret key before accounts can be used.</p>
      <Link href="/community">Browse the community library</Link>
    </div>
  </main></>;
}

export type SharedPrompt = { id: string; title: string; description: string; content: string; category: string; tags: string[] };

export async function publicPrompts(path = '') {
  return fetch(`http://127.0.0.1:${process.env.API_PORT ?? '4000'}/api/public/prompts${path}`, { cache: 'no-store' });
}
