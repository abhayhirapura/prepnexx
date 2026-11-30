'use client';

import { SignIn } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignInPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-72px)] bg-gray-50 dark:bg-brand-bgDark py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-4 flex flex-col items-center">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-poppins">
            Welcome back to PrepNexx
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Sign in to continue your interview prep & coding practice
          </p>
        </div>

        <SignIn
          path="/signin"
          routing="path"
          signUpUrl="/signup"
          fallbackRedirectUrl="/dashboard"
          appearance={{
            elements: {
              card: 'shadow-lg border border-gray-100 dark:border-gray-800 dark:bg-gray-900 text-gray-900 dark:text-white',
              headerTitle: 'text-gray-900 dark:text-white font-bold',
              headerSubtitle: 'text-gray-600 dark:text-gray-400',
              socialButtonsBlockButton: 'text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800',
              socialButtonsBlockButtonText: 'text-gray-800 dark:text-gray-100 font-medium',
              dividerLine: 'bg-gray-200 dark:bg-gray-700',
              dividerText: 'text-gray-500 dark:text-gray-400',
              formFieldLabel: 'text-gray-700 dark:text-gray-300 font-medium',
              formFieldInput: 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white',
              formButtonPrimary: 'bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold',
              footerActionText: 'text-gray-600 dark:text-gray-400',
              footerActionLink: 'text-brand-primary hover:underline font-semibold'
            }
          }}
        />

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
          Don't have an account?{' '}
          <Link href="/signup" className="font-semibold text-brand-primary hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
