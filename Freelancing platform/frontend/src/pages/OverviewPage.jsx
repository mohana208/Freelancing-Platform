import StatCard from "../components/StatCard";
import LoadingBlock from "../components/LoadingBlock";
import { useApp } from "../context/AppContext";

export default function OverviewPage() {
  const { users, internships, courses, projects, loading, error, demoMode } = useApp();

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingBlock label="Preparing FreelanceFlow..." />
      </section>
    );
  }

  const freelancers = users.filter((user) => user.role === "freelancer");
  const eligibleCount = freelancers.filter((user) => (user.completedProjects || 0) >= 2).length;

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-hero-grid bg-slate-900/80 p-8 shadow-panel md:p-12">
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-teal-300">Full Stack Freelancer Hub</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
            Smart projects, working internship applications, protected dashboards, and learning support in one system.
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
            FreelanceFlow now supports demo mode, live API mode, internship apply flows, real auth persistence, dynamic
            eligibility badges, and responsive dashboards.
          </p>
          <p className="mt-5 text-sm text-slate-400">
            Mode: {demoMode ? "Demo mode is active. Backend calls are disabled." : "Live API mode is active."}
          </p>
          {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
        <StatCard label="Freelancers" value={freelancers.length} accent="#14b8a6" />
        <StatCard label="Open Projects" value={projects.filter((item) => item.status === "Open").length} accent="#f59e0b" />
        <StatCard label="Courses" value={courses.length} accent="#38bdf8" />
        <StatCard label="Internship Eligible" value={eligibleCount} accent="#fb7185" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-300">Core modules</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              "Internship apply modal with details, applicants count, and confirm action",
              "Auth with localStorage token handling and protected routes",
              "Demo mode switch for mock data without API calls",
              "Eligibility badges driven by completed projects",
              "Course completion with certificate cards",
              "Skill-based match percentages for internships"
            ].map((item) => (
              <div key={item} className="rounded-3xl bg-white/5 p-4 text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-panel">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-300">Internship spotlight</p>
          <div className="mt-5 space-y-4">
            {internships.slice(0, 2).map((internship) => (
              <div key={internship.id} className="rounded-3xl bg-white/5 p-4">
                <p className="text-sm text-teal-300">{internship.company}</p>
                <h3 className="mt-2 text-xl font-semibold">{internship.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{internship.salary}</p>
                <p className="mt-3 text-sm text-slate-300">{internship.applicantsCount} applicants</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
