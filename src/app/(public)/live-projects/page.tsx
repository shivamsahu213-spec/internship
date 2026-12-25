import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function LiveProjectsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#137F78]">Supervised Project Experience</p>
        <h1 className="text-3xl font-semibold text-[#10243A] sm:text-4xl">Confidentiality-safe sandbox projects.</h1>
        <p className="text-base text-[#556577] leading-relaxed">
          Active projects are explicitly created and assigned by administrators and project managers to activated batches. Internal product names, proprietary architectures, and customer data are never published publicly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-[#DCE2E8] py-8 text-sm">
        {[
          ["Web & API Engineering", "Multi-tenant schemas, authentication hardening, REST endpoints, and regression tests in isolated sandbox repos."],
          ["Data, AI & Analytics", "Synthetic dataset cleaning, SQL transformations, dashboard reporting, and grounded evaluation workflows."],
          ["QA, CRM & Growth", "Boundary test strategies, defect reproduction, CRM automation scenarios, and ethical market case studies."],
        ].map(([title, desc]) => (
          <div key={title} className="space-y-2">
            <h2 className="font-semibold text-[#10243A]">{title}</h2>
            <p className="text-[#556577] leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <Link href="/programs" className="inline-flex h-11 items-center gap-2 rounded-md bg-[#10243A] px-6 text-sm font-medium text-white">
        Browse Eligible Programs <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
