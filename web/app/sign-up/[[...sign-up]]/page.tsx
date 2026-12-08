import { SignUp } from '@clerk/nextjs';
import { clerkConfigured } from '../../auth-config';
import { AuthSetup, PublicHeader } from '../../public-ui';

export const dynamic = 'force-dynamic';

export default function SignUpPage() {
  if (!clerkConfigured()) return <AuthSetup />;
  return <><PublicHeader /><main className="auth-page"><SignUp path="/sign-up" signInUrl="/sign-in" fallbackRedirectUrl="/vault" /></main></>;
}
