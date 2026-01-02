export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black font-sans">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-center py-32 px-6 sm:items-start sm:px-16 bg-white dark:bg-black">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left mt-8">
          <h1 className="text-4xl font-bold text-black dark:text-zinc-50">
            Welcome to Invoicer
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-md">
            Manage your invoices effortlessly, track payments, and keep your business organized.
          </p>
        </div>
        <div className="flex flex-col gap-4 text-base font-medium mt-12 sm:flex-row">
          <a
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-5 text-white transition-colors hover:bg-blue-700 md:w-[180px]"
            href="/login"
          >
            Login
          </a>
          <a
            className="flex h-12 w-full items-center justify-center rounded-full border border-solid border-black/[.08] px-5 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-[180px]"
            href="/signup"
          >
            Sign Up
          </a>
        </div>
      </main>
    </div>
  );
}
