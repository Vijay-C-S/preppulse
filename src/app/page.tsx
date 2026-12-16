import { Dashboard } from "./components/dashboard";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 border-l-2 border-teal-400 pl-5">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">PrepPulse</h1>
          <p className="mt-3 text-slate-300">
            A coding-practice coach that turns your Codeforces and LeetCode progress into a daily plan for what to solve next.
          </p>
        </header>
        <Dashboard />
      </div>
    </main>
  );
}
