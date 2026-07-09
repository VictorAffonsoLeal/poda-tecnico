"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { KeyRound, Mail, ShieldAlert } from "lucide-react";

export default function LoginTecnicoPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fazerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      await signInWithEmailAndPassword(auth, email, senha);
      router.push("/");
    } catch (error: any) {
      console.error("Erro ao fazer login:", error);
      setErrorMsg("Credenciais inválidas. Verifique seu e-mail e senha.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20 flex flex-col">
        
        {/* Header */}
        <header className="text-center mb-8">
          <div className="inline-flex bg-emerald-100 p-4 rounded-full mb-3 text-emerald-800">
            <span className="text-4xl">🌲</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-800">Poda Digital</h1>
          <p className="text-emerald-700 font-bold text-sm uppercase tracking-wider mt-1">Portal do Técnico Vistoriador</p>
          <p className="text-slate-500 text-sm mt-1">Laudos, Pareceres e Avaliação Fitossanitária</p>
        </header>

        {/* Error message */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-center gap-2 mb-6 text-sm font-medium">
            <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <main className="w-full">
          <form onSubmit={fazerLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">E-mail do Técnico</label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="pl-10 pr-4 py-2.5 w-full bg-slate-50 hover:bg-slate-100/50 border border-slate-300 rounded-lg text-sm text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none" 
                  placeholder="seu.nome@prefeitura.gov" 
                  required 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Senha</label>
              <div className="relative">
                <KeyRound className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={senha} 
                  onChange={e => setSenha(e.target.value)} 
                  className="pl-10 pr-10 py-2.5 w-full bg-slate-50 hover:bg-slate-100/50 border border-slate-300 rounded-lg text-sm text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none" 
                  placeholder="••••••••" 
                  required 
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors text-sm font-semibold"
                >
                  {showPassword ? "Esconder" : "Mostrar"}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={isLoading} 
              className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3 rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 mt-6"
            >
              {isLoading ? "Validando Acesso..." : "Entrar no Sistema"}
            </button>
          </form>
        </main>

        <footer className="text-center mt-8 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-400 font-medium">Área restrita para engenheiros agrônomos, florestais e técnicos autorizados da Secretaria do Meio Ambiente.</p>
        </footer>
      </div>
    </div>
  );
}
