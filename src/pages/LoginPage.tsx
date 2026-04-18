export function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="border border-zinc-200 rounded-xl p-8 space-y-4 text-center max-w-sm w-full shadow-sm">
        <h1 className="font-semibold text-base tracking-tight">Mod Suite</h1>
        <p className="text-sm text-zinc-500">
          Sign in with your Reddit mod account to access the dashboard.
        </p>
        <a
          href="/auth/login"
          className="block w-full py-2 px-4 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-700 transition-colors"
        >
          Connect Reddit Account
        </a>
      </div>
    </div>
  );
}
