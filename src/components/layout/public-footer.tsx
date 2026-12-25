import Link from "next/link";
import { BrandLogo } from "./brand-logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo dark />
            <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
              Bridge the gap between academic learning and real-world industry experience through structured 6-month training and supervised project internships.
            </p>
            <p className="text-xs text-slate-500">
              No guaranteed placement, stipend, or government recognition claims unless explicitly verified and configured.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/programs" className="hover:text-teal-300 transition-colors">Program Catalog</Link></li>
              <li><Link href="/internship" className="hover:text-teal-300 transition-colors">6-Month Internship</Link></li>
              <li><Link href="/live-projects" className="hover:text-teal-300 transition-colors">Live Projects</Link></li>
              <li><Link href="/how-it-works" className="hover:text-teal-300 transition-colors">How It Works</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-teal-300 transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Institutions & Students</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/college-partnership" className="hover:text-teal-300 transition-colors">College Partnership</Link></li>
              <li><Link href="/apply" className="hover:text-teal-300 transition-colors">Apply for Internship</Link></li>
              <li><Link href="/student/register" className="hover:text-teal-300 transition-colors">Student Registration</Link></li>
              <li><Link href="/about" className="hover:text-teal-300 transition-colors">About CynoStack Campus</Link></li>
              <li><Link href="/contact" className="hover:text-teal-300 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">Governance & Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy" className="hover:text-teal-300 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-teal-300 transition-colors">Terms of Service</Link></li>
              <li><Link href="/refund-policy" className="hover:text-teal-300 transition-colors">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CynoStack Campus. Independent educational technology platform.</p>
          <p>Demonstration instance — sample colleges, metrics, and transactions are fictional.</p>
        </div>
      </div>
    </footer>
  );
}
