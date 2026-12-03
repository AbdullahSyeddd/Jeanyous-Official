
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { login } from "../lib/authApi";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setMessage("");

    try {
      await login(email, password);
      navigate("/account", { replace: true });
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="flex min-h-[75vh] items-center justify-center px-5 py-20">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-burgundy"
        >
          <ArrowLeft size={17} /> Back to store
        </Link>

        <div className="mb-9">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-burgundy">
            Jeanyous Official
          </p>
          <h1 className="text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl">
            WELCOME BACK.
          </h1>
          <p className="mt-4 text-sm leading-7 text-neutral-600">
            Sign in to your Jeanyous account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-sm font-semibold"
            >
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="min-h-13 w-full border border-burgundy/20 bg-transparent px-4 py-3 outline-offset-2 focus:border-burgundy"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-sm font-semibold"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="min-h-13 w-full border border-burgundy/20 bg-transparent px-4 py-3 pr-14 outline-offset-2 focus:border-burgundy"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <p className="text-xs text-neutral-500">
            Forgot your password? Password recovery is not available yet.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-13 w-full items-center justify-center gap-2 bg-burgundy px-6 py-4 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-[#5f080f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LockKeyhole size={18} />
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <p role="alert" aria-live="polite" className="text-sm text-burgundy">
            {message}
          </p>
        </form>

        <p className="mt-8 text-center text-sm text-neutral-600">
          New to Jeanyous?{" "}
          <Link to="/signup" className="font-bold text-burgundy hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
