import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";

import { AuthProvider, useAuth } from "./context/auth";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
  {
    rel: "stylesheet",
    href:
      "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export default function App() {
  return (
    <>
      <TopNav />
      <main className="container mx-auto p-4">
        <Outlet />
      </main>
    </>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <AuthProvider>
          {children}
        </AuthProvider>

        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function TopNav() {
  const { auth, isLoggedIn } = useAuth();
  const { pathname } = useLocation();

  // Login is rendered at "/" (index) and also at "/login"
  const onLogin = pathname === "/" || pathname.startsWith("/login");

  // HIDE on the login page, and also hide if not logged in
  if (onLogin || !isLoggedIn) return null;

  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <nav className="flex gap-4 text-sm">
          {/* Only show Analytics when logged in */}
          <NavLink
            to="/analytics"
            className={({ isActive }) => (isActive ? "font-semibold" : "hover:underline")}
          >
            Analytics
          </NavLink>
        </nav>
        <div className="text-xs text-gray-600">
          Role: <span className="font-medium">{auth.role}</span>
          {auth.role === "patient" && auth.patientId ? ` · PatientID ${auth.patientId}` : null}
          {auth.role === "physician" && auth.physicianId ? ` · PhysicianID ${auth.physicianId}` : null}
        </div>
      </div>
    </header>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { auth } = useAuth();
  const isDev = import.meta.env.DEV;

  let title = "Unexpected error";
  let message = "Something went wrong.";
  let status = 500;
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    status = error.status;
    if (status === 404) {
      title = "Page not found";
      message = "We couldn’t find that page.";
    } else if (status === 401) {
      title = "Unauthorized";
      message = "You need to sign in to continue.";
    } else if (status === 403) {
      title = "Forbidden";
      message = "You don’t have access to this resource.";
    } else {
      title = "Request error";
      message = error.statusText || message;
    }
  } else if (isDev && error instanceof Error) {
    title = "Application error";
    message = error.message || message;
    stack = error.stack;
  }

  const goBack = () => (history.length > 1 ? navigate(-1) : navigate("/login"));

  const primaryHref = status === 401 || pathname === "/login" ? "/login" : "/analytics";
  const primaryText = status === 401 || pathname === "/login" ? "Go to Login" : "Go to Analytics";

  return (
    <main className="min-h-[60vh] container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h1 className="text-2xl font-semibold mb-1">
          {status !== 500 ? `${status} — ${title}` : title}
        </h1>
        <p className="text-gray-600 mb-6">{message}</p>

        <div className="flex gap-3 mb-6">
          <button
            onClick={goBack}
            className="border rounded-md px-3 py-2 hover:bg-gray-100"
          >
            Go Back
          </button>
          <a
            href={primaryHref}
            className="border rounded-md px-3 py-2 hover:bg-gray-100"
          >
            {primaryText}
          </a>
          {status !== 401 && (
            <button
              onClick={() => location.reload()}
              className="border rounded-md px-3 py-2 hover:bg-gray-100"
            >
              Reload
            </button>
          )}
        </div>

        {pathname !== "/login" && (
          <div className="text-xs text-gray-500 mb-4">
            Role: <span className="font-medium">{auth.role}</span>
            {auth.role === "patient" && auth.patientId ? ` · PatientID ${auth.patientId}` : null}
            {auth.role === "physician" && auth.physicianId ? ` · PhysicianID ${auth.physicianId}` : null}
          </div>
        )}

        {isDev && stack && (
          <details open className="mt-2">
            <summary className="cursor-pointer text-sm text-gray-500">Stack trace (dev only)</summary>
            <pre className="mt-2 p-3 text-xs overflow-auto bg-gray-50 rounded-md">
              <code>{stack}</code>
            </pre>
          </details>
        )}
      </div>
    </main>
  );
}