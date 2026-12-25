export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-5 text-sm text-slate-600 leading-relaxed">
      <h1 className="text-3xl font-bold text-navy-900">Privacy Policy</h1>
      <p><strong>Data Minimization:</strong> SynoStack Campus collects only academic, enrollment, and progress information required to administer training, assessments, project reviews, and certificate verification.</p>
      <p><strong>Demo Mode Guarantee:</strong> In public demonstration mode, only fictional placeholder records are displayed. Do not submit real sensitive personal data into the demo environment.</p>
      <p><strong>Tenant Isolation:</strong> In production mode, PostgreSQL Row Level Security (RLS) restricts institutional access exclusively to authorized records belonging to that college.</p>
      <p><strong>Student Consent & Deletion:</strong> Production deployments support explicit data consent capture, configurable retention periods, and account deletion request workflows.</p>
    </div>
  );
}
