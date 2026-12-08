import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'PromptVault | Your prompt library',
  description: 'Save, organize, and share the prompts you reach for most.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
