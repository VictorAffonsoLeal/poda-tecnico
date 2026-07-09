"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

import { useToast } from "@/context/ToastContext";

interface AuthContextType {
  user: User | null;
  tecnicoData: any | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, tecnicoData: null, loading: true });

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tecnicoData, setTecnicoData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          // Busca na coleção tecnicos do Firestore
          const docRef = doc(db, "tecnicos", currentUser.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            setTecnicoData(docSnap.data());
          } else {
            console.error("Acesso negado: Usuário não é um técnico registrado.");
            await signOut(auth);
            setTecnicoData(null);
            setUser(null);
            showToast("Acesso negado. Esta conta não possui perfil de Técnico.", "erro");
            router.push("/login");
          }
        } catch (error) {
          console.error("Erro ao buscar dados do técnico:", error);
        }
      } else {
        setTecnicoData(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, tecnicoData, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
