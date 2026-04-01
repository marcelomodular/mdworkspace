"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", password: "" });
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    checkSession();
  }, []);

  async function checkSession() {
    try {
      const res = await fetch("/api/auth/session");
      const data = await res.json();
      if (!data.user) {
        router.push("/login");
      } else {
        setCurrentUser(data.user);
        loadUsers();
      }
    } catch {
      router.push("/login");
    }
  }

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.users) setUsers(data.users);
    } catch {
      setMessage({ type: "error", text: "Erro ao carregar usuários" });
    }
    setLoading(false);
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: "success", text: `Usuário ${data.user?.email} criado!` });
        setForm({ email: "", name: "", password: "" });
        loadUsers();
      } else {
        setMessage({ type: "error", text: data.error || "Erro ao criar usuário" });
      }
    } catch {
      setMessage({ type: "error", text: "Erro de conexão" });
    }
    setLoading(false);
  }

  async function logout() {
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
      router.push("/login");
    } catch {
      router.push("/login");
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="border-b border-gray-800 pb-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-semibold text-gray-100">Admin</h1>
            <p className="mt-1 text-sm text-gray-500">
              Logado como: <span className="text-gray-300">{currentUser?.email}</span>
            </p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-gray-800 px-4 py-2 text-sm text-gray-500 hover:border-gray-700 hover:text-gray-300"
          >
            Sair
          </button>
        </div>

        {/* Criar novo usuário */}
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-4 text-base font-medium text-gray-100">Criar usuário</h2>
          <form onSubmit={createUser} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-100">Nome</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-100">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
                  placeholder="email@exemplo.com"
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-100">Senha</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
                className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-100 outline-none placeholder:text-gray-600"
                placeholder="Mínimo 8 caracteres"
              />
            </div>
            {message && (
              <div className={`rounded-lg px-4 py-2 text-sm ${
                message.type === "success"
                  ? "bg-gray-900 text-gray-300 border border-gray-800"
                  : "bg-gray-900 text-gray-400 border border-gray-800"
              }`}>
                {message.text}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg border border-gray-700 bg-gray-800 px-6 py-2 text-sm font-medium text-gray-100 hover:border-gray-600 disabled:opacity-50"
            >
              {loading ? "Criando..." : "Criar usuário"}
            </button>
          </form>
        </section>

        {/* Lista de usuários */}
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-100">Usuários</h2>
            <button
              onClick={loadUsers}
              disabled={loading}
              className="rounded-lg border border-gray-800 px-4 py-1 text-sm text-gray-500 hover:border-gray-700 disabled:opacity-50"
            >
              {loading ? "Carregando..." : "Atualizar"}
            </button>
          </div>
          <div className="space-y-2">
            {users.length === 0 ? (
              <p className="text-sm text-gray-500">Nenhum usuário.</p>
            ) : (
              users.map((user) => (
                <div key={user.id} className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-950 px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-100">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                  <p className="text-xs text-gray-600">
                    {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
