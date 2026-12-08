import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { clerkConfigured } from '../auth-config';
import { AuthSetup } from '../public-ui';
import Vault from './vault';

export const dynamic = 'force-dynamic';

export default async function VaultPage({ searchParams }: { searchParams: Promise<{ prompt?: string }> }) {
  if (!clerkConfigured()) return <AuthSetup />;
  const session = await auth();
  const { prompt } = await searchParams;
  if (!session.userId) {
    const destination = prompt ? '/vault?prompt=' + encodeURIComponent(prompt) : '/vault';
    redirect('/sign-in?redirect_url=' + encodeURIComponent(destination));
  }
  return <Vault key={session.userId} initialPrompt={prompt} />;
}
