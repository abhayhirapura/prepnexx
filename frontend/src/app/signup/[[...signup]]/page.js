'use client';

import { SignUp } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-72px)] bg-gray-50 dark:bg-brand-bgDark py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-4 flex flex-col items-center">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-poppins">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Join PrepNexx to accelerate your career & interview preparation
          </p>
        </div>

        <SignUp
          path="/signup"
          routing="path"
          signInUrl="/signin"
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
          Already have an account?{' '}
          <Link href="/signin" className="font-semibold text-brand-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
