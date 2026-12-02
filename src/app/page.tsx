export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-6 py-16 text-white">
      <div className="w-full max-w-xl border-l-2 border-teal-400 pl-6 sm:pl-8">
        <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">PrepPulse</h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-slate-300">
          A coding-practice coach that turns your Codeforces and LeetCode progress into a daily plan for what to solve next.
        </p>
      </div>
    </main>
  );
}
