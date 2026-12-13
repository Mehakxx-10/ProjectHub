import React from 'react';
import { Link } from 'react-router-dom';

/** NotFound — shown for any URL that doesn't match a route (the "*" route). */
function NotFound() {
  return (
    <main className="min-h-screen bg-[#F8F4EA] flex flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="font-sora font-extrabold text-8xl text-[#6D4CF2]" aria-hidden="true">404</p>
      <h1 className="font-sora font-extrabold text-2xl text-[#132A1D]">Page not found</h1>
      <p className="font-inter text-sm text-[#132A1D]/60 max-w-md">
        The page you are looking for doesn't exist or may have been moved.
      </p>
      <Link to="/" className="px-5 py-2.5 rounded-xl bg-[#6D4CF2] text-white font-inter font-semibold text-sm">
        Back to home
      </Link>
    </main>
  );
}

export default NotFound;
