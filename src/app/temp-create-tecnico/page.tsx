"use client";

import { useState, useEffect } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, doc, setDoc, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function TempCreateTecnicoPage() {
  const [email, setEmail] = useState("tecnico@poda.com.br");
  const [password, setPassword] = useState("tecnico123");
  const [nome, setNome] = useState("Técnico de Teste");
  const [registro, setRegistro] = useState("CREA-SP 999999");
  
  const [status, setStatus] = useState("");
  const [existingTecnicos, setExistingTecnicos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTecnicos = async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "tecnicos"));
      const list: any[] = [];
      snapshot.forEach(doc => {
        list.push({ id: doc.id, ...doc.data() });
      });
      setExistingTecnicos(list);
    } catch (err: any) {
      console.error(err);
      setStatus("Erro ao buscar técnicos: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTecnicos();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Criando conta de autenticação...");
    try {
      // 1. Criar usuário no Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      setStatus("Autenticação criada! Registrando no banco de dados (Firestore: colecao 'tecnicos')...");

      // 2. Registrar na coleção 'tecnicos'
      await setDoc(doc(db, "tecnicos", uid), {
        nome,
        email,
        registro,
        createdAt: new Date().toISOString()
      });

      setStatus("Técnico criado com sucesso! E-mail: " + email + " | Senha: " + password);
      fetchTecnicos();
    } catch (err: any) {
      console.error(err);
      setStatus("Erro ao criar técnico: " + err.message);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto mt-10 bg-white rounded-xl shadow-lg border border-slate-200 text-slate-800">
      <h1 className="text-2xl font-bold mb-2 text-emerald-800">Gerenciador Temporário de Técnicos</h1>
      <p className="text-sm text-slate-500 mb-6">Utilize esta página para visualizar os técnicos existentes ou cadastrar uma nova conta de testes.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Form */}
        <form onSubmit={handleCreate} className="space-y-4">
          <h2 className="text-lg font-bold text-slate-700">Criar Novo Técnico</h2>
          
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Nome Completo</label>
            <input 
              type="text" 
              value={nome} 
              onChange={e => setNome(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">E-mail</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Senha</label>
            <input 
              type="text" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Registro Profissional (CREA/CRBio)</label>
            <input 
              type="text" 
              value={registro} 
              onChange={e => setRegistro(e.target.value)} 
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm text-slate-900 bg-white" 
              required
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded transition-colors text-sm"
          >
            Cadastrar Técnico
          </button>
        </form>

        {/* Existing Users */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-700">Técnicos Registrados no Banco</h2>
          
          {loading ? (
            <p className="text-sm text-slate-500">Carregando lista...</p>
          ) : existingTecnicos.length === 0 ? (
            <p className="text-sm text-amber-600 font-medium">Nenhum técnico cadastrado na coleção 'tecnicos' do Firestore ainda.</p>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {existingTecnicos.map((tecnico) => (
                <div key={tecnico.id} className="p-3 bg-slate-50 rounded border border-slate-200 text-xs">
                  <p className="font-bold text-slate-800">{tecnico.nome}</p>
                  <p className="text-slate-600"><span className="font-semibold">E-mail:</span> {tecnico.email}</p>
                  <p className="text-slate-600"><span className="font-semibold">Registro:</span> {tecnico.registro}</p>
                  <p className="text-slate-400 mt-1"><span className="font-semibold">UID:</span> {tecnico.id}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {status && (
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded text-sm font-semibold">
          {status}
        </div>
      )}
    </div>
  );
}
