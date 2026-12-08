import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse, type NextProxy } from 'next/server';
import { clerkConfigured } from './app/auth-config';

const withClerk = clerkMiddleware();

export const proxy: NextProxy = (request, event) =>
  clerkConfigured() ? withClerk(request, event) : NextResponse.next();

export const config = {
  matcher: ['/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpg|jpeg|webp|png|svg|woff2?|ico)).*)', '/(api)(.*)'],
};
