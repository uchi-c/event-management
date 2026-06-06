import { useMemo, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { AlertCircle, Calendar, Lock, Mail, UserPlus } from "lucide-react";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useAuth } from "../data/authStore";

type LoginLocationState = {
  from?: {
    pathname?: string;
  };
};

export function Login() {
  const { user, isLoading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const redirectTo = state?.from?.pathname ?? "/";

  const [mode, setMode] = useState("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const title = useMemo(
    () => (mode === "signin" ? "Sign in to manage events" : "Create an admin account"),
    [mode]
  );

  if (!isLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match.");
        }

        await signUp({ email, password, fullName });
        navigate(redirectTo, { replace: true });
        return;
      }

      await signIn(email, password);
      navigate(redirectTo, { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 grid lg:grid-cols-[minmax(0,1fr)_520px]">
      <section className="hidden lg:flex flex-col justify-between bg-slate-950 text-white px-12 py-10">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">University Events</p>
            <p className="text-sm text-slate-300">Administrative workspace</p>
          </div>
        </div>

        <div className="max-w-xl space-y-6">
          <h1 className="text-5xl font-bold leading-tight">
            Plan, publish, and monitor campus events from one secure dashboard.
          </h1>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="rounded-lg border border-white/15 p-4">
              <p className="text-2xl font-semibold">Auth</p>
              <p className="text-slate-300 mt-1">Secure session control</p>
            </div>
            <div className="rounded-lg border border-white/15 p-4">
              <p className="text-2xl font-semibold">DB</p>
              <p className="text-slate-300 mt-1">Protected database writes</p>
            </div>
            <div className="rounded-lg border border-white/15 p-4">
              <p className="text-2xl font-semibold">Live</p>
              <p className="text-slate-300 mt-1">Connected event records</p>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-400">
          Access is backed by a secure credentials-based authentication system and Postgres database.
        </p>
      </section>

      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-3">
            <div className="size-10 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold">University Events</p>
              <p className="text-sm text-gray-600">Administrative workspace</p>
            </div>
          </div>

          <Card className="rounded-lg">
            <CardHeader>
              <CardTitle className="text-2xl">{title}</CardTitle>
              <CardDescription>
                Use your admin account to access the event dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={mode} onValueChange={setMode} className="gap-5">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="signin">Sign in</TabsTrigger>
                  <TabsTrigger value="signup">Sign up</TabsTrigger>
                </TabsList>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <TabsContent value="signup" className="space-y-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <div className="relative">
                      <UserPlus className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      <Input
                        id="fullName"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        className="pl-9"
                        placeholder="Alex Morgan"
                        required={mode === "signup"}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="signin" className="hidden" />

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="pl-9"
                        placeholder="admin@university.edu"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="pl-9"
                        autoComplete={mode === "signin" ? "current-password" : "new-password"}
                        minLength={6}
                        required
                      />
                    </div>
                  </div>

                  {mode === "signup" ? (
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        autoComplete="new-password"
                        minLength={6}
                        required
                      />
                    </div>
                  ) : null}

                  {error ? (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : null}

                  {message ? (
                    <Alert>
                      <AlertDescription>{message}</AlertDescription>
                    </Alert>
                  ) : null}

                  <Button className="w-full" type="submit" disabled={isSubmitting}>
                    {isSubmitting
                      ? "Working..."
                      : mode === "signin"
                      ? "Sign in"
                      : "Create account"}
                  </Button>
                </form>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
