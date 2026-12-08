import { SignIn } from '@clerk/nextjs';
import { clerkConfigured } from '../../auth-config';
import { AuthSetup, PublicHeader } from '../../public-ui';

export const dynamic = 'force-dynamic';

export default function SignInPage() {
  if (!clerkConfigured()) return <AuthSetup />;
  return <><PublicHeader /><main className="auth-page"><SignIn path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/vault" /></main></>;
}
