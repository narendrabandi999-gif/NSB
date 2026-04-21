import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-black/5 bg-ink-900 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 rounded-full bg-brand-500 text-white items-center justify-center font-black">
              N
            </span>
            <span className="text-xl font-black">narasaiah</span>
          </div>
          <p className="mt-3 text-white/70 max-w-sm">
            A global community of curious humans learning together.
          </p>
        </div>
        <div>
          <div className="font-semibold text-white/90 mb-3">Explore</div>
          <ul className="space-y-2 text-white/70">
            <li><Link href="/feed">Feed</Link></li>
            <li><Link href="/courses">Courses</Link></li>
            <li><Link href="/events">Events</Link></li>
            <li><Link href="/community">Community</Link></li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-white/90 mb-3">Account</div>
          <ul className="space-y-2 text-white/70">
            <li><Link href="/login">Sign in</Link></li>
            <li><Link href="/signup">Create account</Link></li>
            <li><Link href="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 text-xs text-white/60 flex items-center justify-between">
          <span>© {new Date().getFullYear()} Narasaiah</span>
          <span>Made with love.</span>
        </div>
      </div>
    </footer>
  );
}
