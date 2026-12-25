import Link from "next/link";
import { BrandLogo } from "./brand-logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#DCE2E8] bg-[#10243A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo dark />
            <p className="text-sm text-slate-300/90 leading-relaxed max-w-xs">
              Structured six-month industrial training, technical assessments, and supervised project internships for students and academic institutions.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Programs</h4>
            <ul className="space-y-2.5 text-sm text-slate-300/90">
              <li><Link href="/programs" className="hover:text-white transition-colors">Program Catalog</Link></li>
              <li><Link href="/internship" className="hover:text-white transition-colors">Internship Experience</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link href="/verify-certificate" className="hover:text-white transition-colors">Verify Certificate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Participation</h4>
            <ul className="space-y-2.5 text-sm text-slate-300/90">
              <li><Link href="/apply" className="hover:text-white transition-colors">Apply Now</Link></li>
              <li><Link href="/student/login" className="hover:text-white transition-colors">Student Portal</Link></li>
              <li><Link href="/college-partnership" className="hover:text-white transition-colors">College Partnerships</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About SynoStack Campus</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">Policies</h4>
            <ul className="space-y-2.5 text-sm text-slate-300/90">
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/academic-integrity" className="hover:text-white transition-colors">Academic Integrity</Link></li>
              <li><Link href="/code-of-conduct" className="hover:text-white transition-colors">Code of Conduct</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} SynoStack Campus. All rights reserved.</p>
          <p>SynoStack Campus does not guarantee employment, placements, stipends, or third-party accreditation.</p>
        </div>
      </div>
    </footer>
  );
}
