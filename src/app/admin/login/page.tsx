"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function AdminLogin() {
  const router = useRouter();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!identifier || !password) {
      setError("Please enter your credentials");
      return;
    }
    setBusy(true);
    const res = await login(identifier, password);
    setBusy(false);
    if (!res.ok) {
      setError(res.error || "Invalid credentials");
      return;
    }
    if (res.user?.role !== "ADMIN") {
      setError("This account does not have admin access.");
      return;
    }
    router.push("/admin");
  };

  return (
    <div className="relative h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-cream)' }}>
      <div
        className="absolute rounded-full w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-44 lg:h-44"
        style={{ top: '-20px', left: '-50px', backgroundColor: 'var(--propcarers-orange)' }}
      />
      <div
        className="absolute rounded-full w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-36 lg:h-36"
        style={{ top: '-10px', left: '30px', backgroundColor: 'var(--propcarers-blue)' }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center h-screen px-4 sm:px-8 md:px-12 lg:px-16 pb-32">
        <h1
          className="text-xl sm:text-2xl md:text-3xl mb-2 sm:mb-4 text-center"
          style={{ fontWeight: 400, color: 'var(--text-gray)', fontFamily: 'var(--font-josefin-sans)' }}
        >
          Admin Portal
        </h1>
        <div className="mb-8 sm:mb-10 flex justify-center">
          <Image src="/logo.png" alt="PropCarers Logo" width={460} height={75}
            className="w-48 sm:w-64 md:w-80 lg:w-96 h-auto" priority />
        </div>

        <form onSubmit={handleSignIn} className="flex flex-col items-center w-full max-w-md px-4">
          <input
            type="text"
            placeholder="Admin Email or Username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 mb-4"
            style={{ maxWidth: '350px', border: '1px solid #D0D0D0', borderRadius: '4px', fontFamily: 'var(--font-josefin-sans)', color: 'var(--text-gray)', backgroundColor: '#FFFFFF' }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 mb-2"
            style={{ maxWidth: '350px', border: '1px solid #D0D0D0', borderRadius: '4px', fontFamily: 'var(--font-josefin-sans)', color: 'var(--text-gray)', backgroundColor: '#FFFFFF' }}
          />

          {error && (
            <p className="text-xs sm:text-sm mb-2 text-center" style={{ color: '#D32F2F' }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="text-white font-semibold hover:opacity-90 transition-opacity mb-3 w-32 sm:w-36 md:w-40 disabled:opacity-60"
            style={{ height: '40px', backgroundColor: 'var(--propcarers-orange)', fontFamily: 'var(--font-josefin-sans)', borderRadius: '4px', border: 'none', cursor: 'pointer', fontSize: '14px' }}
          >
            {busy ? 'Signing in…' : 'Admin Sign In'}
          </button>

          <p className="text-xs sm:text-sm text-center" style={{ color: 'var(--text-gray)' }}>
            <a href="/" className="hover:underline" style={{ color: 'var(--propcarers-blue)', fontWeight: 500 }}>
              Back to site
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
