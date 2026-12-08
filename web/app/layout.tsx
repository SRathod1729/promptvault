import { ClerkProvider } from '@clerk/nextjs';
import { clerkConfigured } from './auth-config';
import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'PromptVault | Your prompt library',
  description: 'Save, organize, and share the prompts you reach for most.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{clerkConfigured() ? <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up" signInFallbackRedirectUrl="/vault" signUpFallbackRedirectUrl="/vault">{children}</ClerkProvider> : children}</body></html>;
}
