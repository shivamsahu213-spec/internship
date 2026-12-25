import Link from "next/link";
import { isDemoMode } from "@/lib/config";

export default function DemoLauncherPage() {
  if (!isDemoMode()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Production Environment</p>
        <h1 className="text-2xl font-semibold text-[#10243A]">Demo Launcher Unavailable</h1>
        <p className="text-sm text-[#556577]">
          Demonstration shortcuts and synthetic fixtures are completely disabled in production mode.
        </p>
        <Link href="/" className="inline-flex h-10 items-center rounded-md bg-[#10243A] px-5 text-sm font-medium text-white">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Isolated Demo Mode</p>
      <h1 className="text-2xl font-semibold text-[#10243A]">Presentation Environment</h1>
      <p className="text-sm text-[#556577]">
        Configure a separate isolated demo deployment to run synthetic walkthroughs without touching production Supabase records.
      </p>
      <Link href="/" className="inline-flex h-10 items-center rounded-md bg-[#10243A] px-5 text-sm font-medium text-white">
        Return Home
      </Link>
    </div>
  );
}
