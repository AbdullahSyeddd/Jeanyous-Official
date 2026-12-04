
import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";

type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
};

type AuthResponse = {
  success?: boolean;
  customer?: AuthUser | null;
};

const navigation = [
  { label: "Home", path: "/" },
  { label: "Collections", path: "/collections" },
  { label: "New Arrivals", path: "/new-arrivals" },
  { label: "Customize", path: "/customize" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

export default function Navbar() {
  const { cartCount, setCartOpen } = useCart();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          if (active) setUser(null);
          return;
        }

        const data = (await response.json()) as AuthResponse;
        const account = data.customer;

        if (active) {
          setUser(
            account &&
              (account.role === "admin" ||
                account.role === "customer")
              ? account
              : null
          );
        }
      } catch {
        if (active) setUser(null);
      }
    }

    void checkUser();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => {
      menuRef.current
        ?.querySelector<HTMLButtonElement>(
          'button[aria-label="Close menu"]'
        )
        ?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }

      if (event.key !== "Tab" || !menuRef.current) return;

      const elements = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href]'
        )
      );

      if (!elements.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  async function handleLogout() {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      throw new Error("Logout failed");
    }

    setUser(null);
    setProfileOpen(false);
    setMenuOpen(false);

    window.location.assign("/login");
  } catch {
    alert("Sign out failed. Please try again.");
  }
}

  const isAdmin = user?.role === "admin";
  const accountPath = user ? "/account" : "/login";
  const accountLabel = user ? "My Account" : "Sign In";

  return (
    <>
      <div className="bg-burgundy px-4 py-2.5 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory sm:text-[11px]">
        Wear your own story. / Jeanyous Official
      </div>

      <header
        className={`sticky top-0 z-50 border-b border-white/10 bg-noir text-ivory transition-all duration-300 ${
          scrolled ? "shadow-xl shadow-black/15" : ""
        }`}
      >
        <nav
          aria-label="Main navigation"
          className={`mx-auto flex max-w-[1440px] items-center justify-between px-5 transition-[height] duration-300 md:px-10 lg:px-16 ${
            scrolled ? "h-[68px]" : "h-[82px]"
          }`}
        >
          {/* Left: navigation */}
          <div className="flex min-w-0 flex-1 items-center">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className="rounded-full p-2 transition hover:bg-white/10 xl:hidden"
            >
              <Menu size={24} strokeWidth={1.5} />
            </button>

            <div className="hidden items-center gap-5 xl:flex">
              {navigation.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.11em] transition ${
                      isActive
                        ? "text-[#e9a8b7]"
                        : "text-ivory/75 hover:text-ivory"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Center: brand */}
          <Link
            to="/"
            aria-label="Jeanyous Official homepage"
            className="shrink-0 font-editorial text-[25px] font-semibold tracking-[-0.065em] text-ivory sm:text-[32px]"
          >
            <div className="inline-flex flex-col items-end select-none">
  <span className="font-editorial text-3xl font-bold leading-none tracking-tight text-ivory sm:text-4xl">
    Jeanyous
  </span>

  <span className="mt-1 text-[9px] font-medium leading-none tracking-[0.2em] text-ivory/80">
    By Void
  </span>
</div>
          </Link>

          {/* Right: account and bag */}
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-3">
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((open) => !open)}
                aria-label="Account menu"
                aria-haspopup="true"
                aria-expanded={profileOpen}
                className={`rounded-full p-2 transition hover:bg-white/10 ${
                  profileOpen ? "bg-white/10" : ""
                }`}
              >
                <UserRound size={21} strokeWidth={1.5} />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: reducedMotion ? 0 : -8,
                    }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      y: reducedMotion ? 0 : -8,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.18,
                    }}
                    className="absolute right-0 top-[calc(100%+16px)] z-[80] w-[240px] border border-[#e5d9ce] bg-[#F5F0E8] p-2 text-[#151515] shadow-2xl"
                  >
                    {user && (
                      <div className="border-b border-[#e5d9ce] px-3 py-3">
                        <p className="truncate text-sm font-semibold">
                          {user.name}
                        </p>
                        <p className="mt-1 truncate text-xs text-neutral-500">
                          {user.email}
                        </p>
                      </div>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[#690D20] transition hover:bg-[#eaded4]"
                      >
                        <LayoutDashboard size={17} />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to={accountPath}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 px-3 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition hover:bg-[#eaded4]"
                    >
                      <UserRound size={17} />
                      {accountLabel}
                    </Link>

                    {user && (
  <button
    type="button"
    onClick={() => void handleLogout()}
    className="flex w-full items-center gap-3 px-3 py-3 text-left text-xs font-semibold uppercase tracking-[0.08em] transition hover:bg-[#eaded4]"
  >
    <LogOut size={17} />
    Sign Out
  </button>
)}

                    {!user && (
                      <Link
                        to="/signup"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-3 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition hover:bg-[#eaded4]"
                      >
                        <ArrowUpRight size={17} />
                        Create Account
                      </Link>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              aria-label={`Open shopping bag, ${cartCount} items`}
              onClick={() => setCartOpen(true)}
              className="relative rounded-full p-2 transition hover:bg-white/10"
            >
              <ShoppingBag size={22} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile navigation remains unchanged */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[100] xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : 0.2,
            }}
          >
            <button
              type="button"
              aria-label="Close navigation overlay"
              className="absolute inset-0 bg-black/70"
              onClick={() => setMenuOpen(false)}
            />

            <motion.aside
              ref={menuRef}
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "tween",
                duration: reducedMotion ? 0 : 0.32,
                ease: "easeInOut",
              }}
              className="absolute inset-y-0 left-0 flex w-[min(85vw,380px)] flex-col overflow-y-auto bg-noir p-7 text-ivory shadow-2xl"
            >
              <div className="mb-12 flex items-center justify-between">
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="font-editorial text-2xl tracking-[-0.06em]"
                >
                  <div className="inline-flex flex-col items-end select-none">
  <span className="font-editorial text-3xl font-bold leading-none tracking-tight text-ivory sm:text-4xl">
    Jeanyous
  </span>

  <span className="mt-1 text-[9px] font-medium leading-none tracking-[0.2em] text-ivory/80">
    By Void
  </span>
</div>
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-2 hover:bg-white/10"
                >
                  <X size={23} />
                </button>
              </div>

              <div className="flex flex-col gap-5">
                {navigation.map((item, index) => (
                  <motion.div
                    key={item.path}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, x: -20 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: reducedMotion ? 0 : index * 0.04,
                    }}
                  >
                    <NavLink
                      to={item.path}
                      end={item.path === "/"}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between border-b border-white/15 pb-4 font-editorial text-2xl ${
                          isActive
                            ? "text-[#e9a8b7]"
                            : "text-ivory"
                        }`
                      }
                    >
                      {item.label}
                      <ArrowUpRight size={19} />
                    </NavLink>
                  </motion.div>
                ))}

                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-b border-white/15 pb-4 font-editorial text-2xl ${
                        isActive
                          ? "text-white"
                          : "text-[#e9a8b7]"
                      }`
                    }
                  >
                    Admin Dashboard
                    <ArrowUpRight size={19} />
                  </NavLink>
                )}

                <NavLink
                  to={accountPath}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-white/15 pb-4 font-editorial text-2xl"
                >
                  {accountLabel}
                  <UserRound size={19} />
                </NavLink>
              </div>

              <div className="mt-auto border-t border-white/15 pt-6 text-[10px] uppercase tracking-[0.2em] text-ivory/50">
                Jeanyous Official
                <p className="mt-2">Wear your own story.</p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
