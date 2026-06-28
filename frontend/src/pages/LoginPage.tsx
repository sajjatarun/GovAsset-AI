import { useState } from "react";
import { useNavigate } from "react-router";
import { api, clearAuth, setAuth } from "../lib/api";
import { Button, Field } from "../components/ui";

export function LoginPage() {
  const [email, setEmail] = useState("admin@pap.gov");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      clearAuth();
      setAuth(await api.login(email, password));
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Check backend is running on http://localhost:8080.");
    }
  }
  return <main className="grid min-h-screen place-items-center bg-[linear-gradient(135deg,#eef7f5,#fff8ed)] p-4 sm:p-6">
    <form onSubmit={submit} className="panel grid w-full max-w-md gap-4 p-5 sm:p-6">
      <div><h1 className="text-xl font-bold sm:text-2xl">Public Asset Passport</h1><p className="text-sm text-muted">Secure government asset operations console</p></div>
      <Field label="Email"><input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></Field>
      <Field label="Password"><input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /></Field>
      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <Button type="submit">Sign in</Button>
      <Button type="button" variant="muted" onClick={() => { setEmail("admin@pap.gov"); setPassword("Password123!"); }}>Use admin demo login</Button>
      <p className="text-xs text-muted">Use the admin account for dashboard, asset registration, documents, route advisory, and audit features.</p>
    </form>
  </main>;
}
