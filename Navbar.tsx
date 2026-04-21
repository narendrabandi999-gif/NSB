import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-black/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 rounded-full bg-brand-600 text-white items-center justify-center font-black">
            N
          </span>
          <span className="text-lg font-black tracking-tight">narasaiah</span>
        </Link>
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-ink-900/80">
          <Link href="/feed" className="hover:text-ink-900">Feed</Link>
          <Link href="/courses" className="hover:text-ink-900">Courses</Link>
          <Link href="/events" className="hover:text-ink-900">Events</Link>
          <Link href="/community" className="hover:text-ink-900">Community</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link href="/dashboard" className="text-sm font-semibold hidden sm:inline">
                Hi, {user.name.split(" ")[0]}
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold hidden sm:inline">
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary">Join free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
