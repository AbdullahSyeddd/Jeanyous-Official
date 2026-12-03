
import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { LockKeyhole, LoaderCircle } from "lucide-react";

type Props = {
  children: ReactNode;
};

type AccessState = "loading" | "allowed" | "denied" | "error";

export default function AdminGuard({ children }: Props) {
  const location = useLocation();
  const [access, setAccess] = useState<AccessState>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function checkAccess() {
      setAccess("loading");

      try {
        const response = await fetch("/api/admin/orders", {
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (response.ok) {
          setAccess("allowed");
        } else if (response.status === 401 || response.status === 403) {
          setAccess("denied");
        } else {
          setAccess("error");
        }
      } catch {
        if (!controller.signal.aborted) {
          setAccess("error");
        }
      }
    }

    void checkAccess();

    return () => controller.abort();
  }, [location.pathname]);

  if (access === "loading") {
    return (
      <section
        className="flex min-h-[60vh] items-center justify-center"
        role="status"
      >
        <LoaderCircle
          size={30}
          className="animate-spin text-[#690D20]"
        />
        <span className="ml-3 text-sm">Checking admin access...</span>
      </section>
    );
  }

  if (access === "denied") {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <LockKeyhole size={48} className="text-[#690D20]" />

        <h1 className="mt-7 text-3xl font-extrabold">
          ACCESS RESTRICTED.
        </h1>

        <p className="mt-4 text-sm leading-7 text-neutral-600">
          This area is available to authorized JEANYOUS
          administrators only.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/login"
            state={{ from: location.pathname }}
            className="bg-[#690D20] px-7 py-3 text-xs font-bold uppercase tracking-widest text-white"
          >
            Admin Login
          </Link>

          <Link
            to="/"
            className="border border-[#690D20] px-7 py-3 text-xs font-bold uppercase tracking-widest text-[#690D20]"
          >
            Back to Store
          </Link>
        </div>
      </section>
    );
  }

  if (access === "error") {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <h1 className="text-2xl font-bold">
          Unable to Verify Access
        </h1>

        <p className="mt-4 text-sm text-neutral-600">
          The server could not verify your admin permissions.
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-7 bg-[#690D20] px-7 py-3 text-xs font-bold uppercase tracking-widest text-white"
        >
          Retry
        </button>
      </section>
    );
  }

  return <>{children}</>;
}
