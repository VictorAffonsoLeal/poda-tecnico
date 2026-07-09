"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { 
  LogOut, 
  Search, 
  FileText, 
  MapPin, 
  Calendar, 
  AlertTriangle, 
  ClipboardCheck, 
  ExternalLink,
  ChevronRight,
  TrendingDown,
  User,
  Info,
  Check,
  X,
  Camera,
  Download,
  Image as ImageIcon,
  Upload
} from "lucide-react";

export default function TecnicoDashboardPage() {
  const router = useRouter();
  const { user, tecnicoData, loading } = useAuth();
  const { showToast } = useToast();
  
  const [solicitacoes, setSolicitacoes] = useState<any[]>([]);
  
  // Camera & Photo Upload States
  const [showPickerModal, setShowPickerModal] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [loadingDados, setLoadingDados] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<any | null>(null);

  // States para o Formulário e Questionário de Laudo
  const [arvoresLaudo, setArvoresLaudo] = useState<any[]>([
    {
      id: 1,
      identificador: "Árvore 1",
      especie: "",
      dap: "",
      altura: "",
      inclinacao: "",
      fiacaoProxima: null,
      danosEstruturais: null,
      pragasCupins: null,
      troncoOco: null,
      arvoreMorta: null,
      grauRisco: "Baixo",
      decisaoFinal: "",
      parecerTecnico: "",
      podaFormacaoConducao: "",
      podaLimpeza: "",
      podaAdequacao: "",
      podaEmergencial: "",
      podaLevantamentoCopa: "",
      incompatibilidadeCalcada: false,
      incompatibilidadeEsgotoAgua: false,
      incompatibilidadeDanosConstrucao: false,
      incompatibilidadePassagemPedestres: false,
      incompatibilidadePorteEspecie: false,
      fitossanitarioParasitas: false,
      fitossanitarioApodrecimento: false,
      fitossanitarioSenescente: false,
      obrasImplantacao: false,
      obrasVeiculos: false,
      emergenciaRiscoPop: false,
      emergenciaGalhosCaindo: false
    }
  ]);

  const adicionarArvore = () => {
    setArvoresLaudo(prev => [
      ...prev,
      {
        id: Date.now(),
        identificador: `Árvore ${prev.length + 1}`,
        especie: "",
        dap: "",
        altura: "",
        inclinacao: "",
        fiacaoProxima: null,
        danosEstruturais: null,
        pragasCupins: null,
        troncoOco: null,
        arvoreMorta: null,
        grauRisco: "Baixo",
        decisaoFinal: "",
        parecerTecnico: "",
        podaFormacaoConducao: "",
        podaLimpeza: "",
        podaAdequacao: "",
        podaEmergencial: "",
        podaLevantamentoCopa: "",
        incompatibilidadeCalcada: false,
        incompatibilidadeEsgotoAgua: false,
        incompatibilidadeDanosConstrucao: false,
        incompatibilidadePassagemPedestres: false,
        incompatibilidadePorteEspecie: false,
        fitossanitarioParasitas: false,
        fitossanitarioApodrecimento: false,
        fitossanitarioSenescente: false,
        obrasImplantacao: false,
        obrasVeiculos: false,
        emergenciaRiscoPop: false,
        emergenciaGalhosCaindo: false
      }
    ]);
  };

  const removerArvoreLaudo = (id: number) => {
    setArvoresLaudo(prev => prev.filter(t => t.id !== id));
  };

  const atualizarArvoreLaudo = (id: number, key: string, value: any) => {
    setArvoresLaudo(prev => prev.map(t => t.id === id ? { ...t, [key]: value } : t));
  };

  const [compensacaoAmbiental, setCompensacaoAmbiental] = useState("");
  const [decisaoFinal, setDecisaoFinal] = useState("");
  const [parecerTecnico, setParecerTecnico] = useState("");
  const [assinaturaCrea, setAssinaturaCrea] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Novos campos do Laudo de Vistoria
  const [autorizacaoPara, setAutorizacaoPara] = useState("");
  const [tipoImovel, setTipoImovel] = useState("");
  const [secretariaResponsavel, setSecretariaResponsavel] = useState("");
  const [qtdSupressao, setQtdSupressao] = useState("");
  const [qtdPoda, setQtdPoda] = useState("");
  
  // Abas e Novos campos para o Laudo de Área Privada/Institucional
  const [activeTab, setActiveTab] = useState<"publico" | "privado">("publico");
  const [requerenteTipo, setRequerenteTipo] = useState(""); // Proprietário | Inquilino | Outro
  const [requerenteNome, setRequerenteNome] = useState("");
  const [requerenteFone, setRequerenteFone] = useState("");
  const [localIntervencao, setLocalIntervencao] = useState(""); // Interno | Externo
  const [anotacoesCampo, setAnotacoesCampo] = useState("");
  const [podaDrasticaQtd, setPodaDrasticaQtd] = useState("");
  
  // Tipos de poda - moved to per-tree state

  // Critérios e Fitossanitários - moved to per-tree state

  const [materialComplementarAnexo, setMaterialComplementarAnexo] = useState<boolean | null>(null);
  const [observacoesGerais, setObservacoesGerais] = useState("");

  // Substituição
  const [supressaoQtdSubstituicao, setSupressaoQtdSubstituicao] = useState("");
  const [substituicaoQtd, setSubstituicaoQtd] = useState("");
  const [substituicaoPorte, setSubstituicaoPorte] = useState("");

  // Outras Observações
  const [obsArvoreVizinho, setObsArvoreVizinho] = useState(false);
  const [obsArvoreDivisa, setObsArvoreDivisa] = useState(false);
  const [obsAbelhasComFerrao, setObsAbelhasComFerrao] = useState(false);
  const [obsAbelhasSemFerrao, setObsAbelhasSemFerrao] = useState(false);
  const [obsNinhoAguardar, setObsNinhoAguardar] = useState(false);
  const [obsAumentarRecorteCalcada, setObsAumentarRecorteCalcada] = useState(false);
  const [obsEnderecoIncompleto, setObsEnderecoIncompleto] = useState(false);
  const [obsEnderecoErrado, setObsEnderecoErrado] = useState(false);
  const [obsEnderecoNaoEncontrado, setObsEnderecoNaoEncontrado] = useState(false);
  const [obsPodaDrastica, setObsPodaDrastica] = useState(false);
  const [obsAguardarFlorescimento, setObsAguardarFlorescimento] = useState(false);

  // Efeito de proteção da rota
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Carregar as solicitações (vistorias pendentes)
  useEffect(() => {
    if (!user) return;
    
    // Mostra solicitações pendentes de análise ou que já estão em análise
    const q = query(collection(db, "solicitacoes"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const arr: any[] = [];
      querySnapshot.forEach((doc) => {
        arr.push({ id: doc.id, ...doc.data() });
      });
      // Filtra solicitações que precisam de vistoria, que estão designadas para este técnico e que ainda não possuem laudo técnico
      const filtradas = arr.filter(s => (s.status === "Criado" || s.status === "Em Análise") && s.tecnicoId === user.uid && !s.laudoTecnico);
      setSolicitacoes(filtradas);
      setLoadingDados(false);
    }, (error) => {
      console.error("Erro ao buscar solicitações:", error);
      setLoadingDados(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Sincronizar dados do formulário quando selecionar uma nova solicitação
  useEffect(() => {
    if (selectedSolicitacao) {
      const laudo = selectedSolicitacao.laudoTecnico;
      if (laudo) {
        setActiveTab(laudo.formType || "publico");
        setRequerenteTipo(laudo.requerenteTipo || "");
        setRequerenteNome(laudo.requerenteNome || "");
        setRequerenteFone(laudo.requerenteFone || "");
        setLocalIntervencao(laudo.localIntervencao || "");
        setAnotacoesCampo(laudo.anotacoesCampo || "");
        setPodaDrasticaQtd(laudo.podaDrasticaQtd || "");
        
        setCompensacaoAmbiental(laudo.compensacaoAmbiental || "");
        setDecisaoFinal(laudo.decisaoFinal || "");
        setParecerTecnico(laudo.parecerTecnico || "");
        setAssinaturaCrea(laudo.assinaturaCrea || "");
        setAutorizacaoPara(laudo.autorizacaoPara || "");
        setTipoImovel(laudo.tipoImovel || "");
        setSecretariaResponsavel(laudo.secretariaResponsavel || "");
        setQtdSupressao(laudo.qtdSupressao !== undefined ? String(laudo.qtdSupressao) : "");
        setQtdPoda(laudo.qtdPoda !== undefined ? String(laudo.qtdPoda) : "");
        setMaterialComplementarAnexo(laudo.materialComplementarAnexo ?? null);
        setObservacoesGerais(laudo.observacoesGerais || "");
        setSupressaoQtdSubstituicao(laudo.supressaoQtdSubstituicao !== undefined ? String(laudo.supressaoQtdSubstituicao) : "");
        setSubstituicaoQtd(laudo.substituicaoQtd !== undefined ? String(laudo.substituicaoQtd) : "");
        setSubstituicaoPorte(laudo.substituicaoPorte || "");
        setObsArvoreVizinho(laudo.obsArvoreVizinho || false);
        setObsArvoreDivisa(laudo.obsArvoreDivisa || false);
        setObsAbelhasComFerrao(laudo.obsAbelhasComFerrao || false);
        setObsAbelhasSemFerrao(laudo.obsAbelhasSemFerrao || false);
        setObsNinhoAguardar(laudo.obsNinhoAguardar || false);
        setObsAumentarRecorteCalcada(laudo.obsAumentarRecorteCalcada || false);
        setObsEnderecoIncompleto(laudo.obsEnderecoIncompleto || false);
        setObsEnderecoErrado(laudo.obsEnderecoErrado || false);
        setObsEnderecoNaoEncontrado(laudo.obsEnderecoNaoEncontrado || false);
        setObsPodaDrastica(laudo.obsPodaDrastica || false);
        setObsAguardarFlorescimento(laudo.obsAguardarFlorescimento || false);

        if (laudo.arvores && laudo.arvores.length > 0) {
          setArvoresLaudo(laudo.arvores);
        } else {
          // Backward compatibility map
          setArvoresLaudo([{
            id: 1,
            identificador: "Árvore 1",
            especie: laudo.especie || "",
            dap: laudo.dap !== undefined ? String(laudo.dap) : "",
            altura: laudo.altura !== undefined ? String(laudo.altura) : "",
            inclinacao: laudo.inclinacao !== undefined ? String(laudo.inclinacao) : "",
            fiacaoProxima: laudo.fiacaoProxima ?? null,
            danosEstruturais: laudo.danosEstruturais ?? null,
            pragasCupins: laudo.pragasCupins ?? null,
            troncoOco: laudo.troncoOco ?? null,
            arvoreMorta: laudo.arvoreMorta ?? null,
            grauRisco: laudo.grauRisco || "Baixo",
            decisaoFinal: laudo.decisaoFinal || "",
            parecerTecnico: laudo.parecerTecnico || "",
            podaFormacaoConducao: laudo.podaFormacaoConducao || "",
            podaLimpeza: laudo.podaLimpeza || "",
            podaAdequacao: laudo.podaAdequacao || "",
            podaEmergencial: laudo.podaEmergencial || "",
            podaLevantamentoCopa: laudo.podaLevantamentoCopa || "",
            incompatibilidadeCalcada: laudo.incompatibilidadeCalcada || false,
            incompatibilidadeEsgotoAgua: laudo.incompatibilidadeEsgotoAgua || false,
            incompatibilidadeDanosConstrucao: laudo.incompatibilidadeDanosConstrucao || false,
            incompatibilidadePassagemPedestres: laudo.incompatibilidadePassagemPedestres || false,
            incompatibilidadePorteEspecie: laudo.incompatibilidadePorteEspecie || false,
            fitossanitarioParasitas: laudo.fitossanitarioParasitas || false,
            fitossanitarioApodrecimento: laudo.fitossanitarioApodrecimento || false,
            fitossanitarioSenescente: laudo.fitossanitarioSenescente || false,
            obrasImplantacao: laudo.obrasImplantacao || false,
            obrasVeiculos: laudo.obrasVeiculos || false,
            emergenciaRiscoPop: laudo.emergenciaRiscoPop || false,
            emergenciaGalhosCaindo: laudo.emergenciaGalhosCaindo || false
          }]);
        }
      } else {
        // Reset formulário
        setActiveTab("publico");
        setRequerenteTipo("");
        setRequerenteNome("");
        setRequerenteFone("");
        setLocalIntervencao("");
        setAnotacoesCampo("");
        setPodaDrasticaQtd("");

        setCompensacaoAmbiental("");
        setDecisaoFinal("");
        setParecerTecnico("");
        setAssinaturaCrea(tecnicoData ? `${tecnicoData.nome} - ${tecnicoData.registro || 'CREA-SP'}` : "");
        setAutorizacaoPara("");
        setTipoImovel("");
        setSecretariaResponsavel("");
        setQtdSupressao("");
        setQtdPoda("");
        setMaterialComplementarAnexo(null);
        setObservacoesGerais("");
        setSupressaoQtdSubstituicao("");
        setSubstituicaoQtd("");
        setSubstituicaoPorte("");
        setObsArvoreVizinho(false);
        setObsArvoreDivisa(false);
        setObsAbelhasComFerrao(false);
        setObsAbelhasSemFerrao(false);
        setObsNinhoAguardar(false);
        setObsAumentarRecorteCalcada(false);
        setObsEnderecoIncompleto(false);
        setObsEnderecoErrado(false);
        setObsEnderecoNaoEncontrado(false);
        setObsPodaDrastica(false);
        setObsAguardarFlorescimento(false);

        setArvoresLaudo([{
          id: Date.now(),
          identificador: "Árvore 1",
          especie: "",
          dap: "",
          altura: "",
          inclinacao: "",
          fiacaoProxima: null,
          danosEstruturais: null,
          pragasCupins: null,
          troncoOco: null,
          arvoreMorta: null,
          grauRisco: "Baixo",
          decisaoFinal: "",
          parecerTecnico: "",
          podaFormacaoConducao: "",
          podaLimpeza: "",
          podaAdequacao: "",
          podaEmergencial: "",
          podaLevantamentoCopa: "",
          incompatibilidadeCalcada: false,
          incompatibilidadeEsgotoAgua: false,
          incompatibilidadeDanosConstrucao: false,
          incompatibilidadePassagemPedestres: false,
          incompatibilidadePorteEspecie: false,
          fitossanitarioParasitas: false,
          fitossanitarioApodrecimento: false,
          fitossanitarioSenescente: false,
          obrasImplantacao: false,
          obrasVeiculos: false,
          emergenciaRiscoPop: false,
          emergenciaGalhosCaindo: false
        }]);
      }
    }
  }, [selectedSolicitacao, tecnicoData]);

  const efetuarLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const handleSalvarLaudo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSolicitacao) return;

    if (activeTab === "publico") {
      if (!assinaturaCrea || !autorizacaoPara || !tipoImovel || !secretariaResponsavel || !decisaoFinal || !parecerTecnico) {
        showToast("Por favor, preencha todos os campos globais obrigatórios da Área Pública (Autorização, Tipo de Imóvel, Responsável, Decisão, Parecer e Assinatura/CREA).", "erro");
        return;
      }
    } else {
      if (!assinaturaCrea || !autorizacaoPara || !tipoImovel || !requerenteNome || !requerenteFone || !localIntervencao || !decisaoFinal || !parecerTecnico) {
        showToast("Por favor, preencha todos os campos globais obrigatórios da Área Privada (Autorização, Tipo de Imóvel, Nome, Fone, Local, Decisão, Parecer e Assinatura/CREA).", "erro");
        return;
      }
    }

    for (const tree of arvoresLaudo) {
      if (!tree.especie || !tree.dap || !tree.altura || !tree.decisaoFinal || !tree.parecerTecnico) {
        showToast(`Por favor, preencha todos os campos obrigatórios para a ${tree.identificador} (Espécie, DAP, Altura, Decisão e Parecer).`, "erro");
        return;
      }
      if (tree.fiacaoProxima === null || tree.danosEstruturais === null || tree.pragasCupins === null || tree.troncoOco === null || tree.arvoreMorta === null) {
        showToast(`Por favor, responda todas as perguntas do questionário fitossanitário para a ${tree.identificador}.`, "erro");
        return;
      }
    }

    setIsSaving(true);
    try {
      const docRef = doc(db, "solicitacoes", selectedSolicitacao.id);
      const firstTree = arvoresLaudo[0] || {};
      
      const laudoTecnico = {
        tecnicoId: user?.uid,
        tecnicoNome: tecnicoData?.nome || user?.email,
        registroProfissional: tecnicoData?.registro || "Não especificado",
        especie: firstTree.especie || "",
        dap: firstTree.dap ? parseFloat(firstTree.dap) : 0,
        altura: firstTree.altura ? parseFloat(firstTree.altura) : 0,
        inclinacao: firstTree.inclinacao ? parseFloat(firstTree.inclinacao) : 0,
        fiacaoProxima: firstTree.fiacaoProxima,
        danosEstruturais: firstTree.danosEstruturais,
        pragasCupins: firstTree.pragasCupins,
        troncoOco: firstTree.troncoOco,
        arvoreMorta: firstTree.arvoreMorta,
        grauRisco: firstTree.grauRisco || "Baixo",
        compensacaoAmbiental,
        decisaoFinal, // global decision
        parecerTecnico, // global parecer
        assinaturaCrea,
        dataEmissao: new Date().toLocaleDateString('pt-BR'),

        // novos campos:
        formType: activeTab,
        autorizacaoPara,
        tipoImovel,
        secretariaResponsavel: activeTab === "publico" ? secretariaResponsavel : "",
        requerenteTipo: activeTab === "privado" ? requerenteTipo : "",
        requerenteNome: activeTab === "privado" ? requerenteNome : "",
        requerenteFone: activeTab === "privado" ? requerenteFone : "",
        localIntervencao: activeTab === "privado" ? localIntervencao : "",
        anotacoesCampo: activeTab === "privado" ? anotacoesCampo : "",
        podaDrasticaQtd: activeTab === "privado" ? podaDrasticaQtd : "",
        qtdSupressao: supressaoQtdSubstituicao ? parseInt(supressaoQtdSubstituicao) : 0,
        qtdPoda: 0,
        podaFormacaoConducao: firstTree.podaFormacaoConducao || "",
        podaLimpeza: firstTree.podaLimpeza || "",
        podaAdequacao: firstTree.podaAdequacao || "",
        podaEmergencial: firstTree.podaEmergencial || "",
        podaLevantamentoCopa: firstTree.podaLevantamentoCopa || "",
        incompatibilidadeCalcada: firstTree.incompatibilidadeCalcada || false,
        incompatibilidadeEsgotoAgua: firstTree.incompatibilidadeEsgotoAgua || false,
        incompatibilidadeDanosConstrucao: firstTree.incompatibilidadeDanosConstrucao || false,
        incompatibilidadePassagemPedestres: firstTree.incompatibilidadePassagemPedestres || false,
        incompatibilidadePorteEspecie: firstTree.incompatibilidadePorteEspecie || false,
        fitossanitarioParasitas: firstTree.fitossanitarioParasitas || false,
        fitossanitarioApodrecimento: firstTree.fitossanitarioApodrecimento || false,
        fitossanitarioSenescente: firstTree.fitossanitarioSenescente || false,
        obrasImplantacao: firstTree.obrasImplantacao || false,
        obrasVeiculos: firstTree.obrasVeiculos || false,
        emergenciaRiscoPop: firstTree.emergenciaRiscoPop || false,
        emergenciaGalhosCaindo: firstTree.emergenciaGalhosCaindo || false,
        materialComplementarAnexo,
        observacoesGerais,
        supressaoQtdSubstituicao: supressaoQtdSubstituicao ? parseInt(supressaoQtdSubstituicao) : 0,
        substituicaoQtd: substituicaoQtd ? parseInt(substituicaoQtd) : 0,
        substituicaoPorte,
        obsArvoreVizinho,
        obsArvoreDivisa,
        obsAbelhasComFerrao,
        obsAbelhasSemFerrao,
        obsNinhoAguardar,
        obsAumentarRecorteCalcada,
        obsEnderecoIncompleto,
        obsEnderecoErrado,
        obsEnderecoNaoEncontrado,
        obsPodaDrastica,
        obsAguardarFlorescimento,
        
        // array of all trees:
        arvores: arvoresLaudo
      };

      // O técnico apenas emite o laudo e recomenda a decisão.
      // O status permanece "Em Análise" até que o servidor municipal homologue na área de ação do servidor.
      let novoStatus = "Em Análise";
      let descricaoHistorico = "";

      if (decisaoFinal === "Aprovado - Poda Autorizada") {
        descricaoHistorico = `Laudo Técnico emitido. Parecer técnico: Recomendada a Poda da árvore. Técnico: ${laudoTecnico.tecnicoNome}. Aguardando homologação do servidor.`;
      } else if (decisaoFinal === "Aprovado - Supressão Autorizada") {
        descricaoHistorico = `Laudo Técnico emitido. Parecer técnico: Recomendada a Supressão (Corte) do espécime. Técnico: ${laudoTecnico.tecnicoNome}. Aguardando homologação do servidor.`;
      } else if (decisaoFinal === "Recusado - Indeferido") {
        descricaoHistorico = `Laudo Técnico emitido. Parecer técnico: Recomendado indeferimento / Não autorizado. Motivo: ${parecerTecnico}. Técnico: ${laudoTecnico.tecnicoNome}. Aguardando homologação do servidor.`;
      } else if (decisaoFinal === "Manter em Observação") {
        descricaoHistorico = `Laudo Técnico emitido. Parecer técnico: Recomendado manter em observação/monitoramento fitossanitário periódico. Técnico: ${laudoTecnico.tecnicoNome}. Aguardando homologação do servidor.`;
      }

      const originalType = selectedSolicitacao.originalType || selectedSolicitacao.type;
      const typeChanged = selectedSolicitacao.type !== originalType;

      if (typeChanged) {
        descricaoHistorico += ` [Alteração de Tipo] Categoria alterada de "${originalType}" para "${selectedSolicitacao.type}" pelo técnico vistoriador.`;
      }

      const historicoEntry = {
        data: new Date().toLocaleDateString('pt-BR'),
        status: novoStatus,
        descricao: descricaoHistorico
      };

      const updatePayload: any = {
        status: novoStatus,
        laudoTecnico,
        historico: arrayUnion(historicoEntry)
      };

      if (typeChanged) {
        updatePayload.type = selectedSolicitacao.type;
      }

      await updateDoc(docRef, updatePayload);

      showToast("Laudo Técnico salvo e assinado digitalmente com sucesso!", "sucesso");
      setSelectedSolicitacao(null);
      // Remove da lista
      setSolicitacoes(prev => prev.filter(s => s.id !== selectedSolicitacao.id));

    } catch (error) {
      console.error("Erro ao salvar laudo técnico:", error);
      showToast("Ocorreu um erro ao salvar o laudo técnico. Tente novamente.", "erro");
    } finally {
      setIsSaving(false);
    }
  };

  const getUploadUrl = () => {
    if (typeof window !== "undefined") {
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      if (isLocal && process.env.NEXT_PUBLIC_UPLOAD_URL) {
        return process.env.NEXT_PUBLIC_UPLOAD_URL;
      }
    }
    return "https://poda-app.nivl.com.br/api/upload.php";
  };

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0 || !selectedSolicitacao || !user) return;

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("userId", user.uid);
      files.forEach((file) => {
        formDataUpload.append("files[]", file);
      });

      const resUpload = await fetch(getUploadUrl(), {
        method: "POST",
        body: formDataUpload,
      });

      const dataUpload = await resUpload.json();

      if (dataUpload.urls && dataUpload.urls.length > 0) {
        const photoObjects = dataUpload.urls.map((urlStr: string) => ({
          url: urlStr,
          autor: "tecnico",
          data: new Date().toLocaleDateString('pt-BR')
        }));

        const docRef = doc(db, "solicitacoes", selectedSolicitacao.id);
        const updatedFotos = [...(selectedSolicitacao.fotos || []), ...photoObjects];
        
        for (const photoObj of photoObjects) {
          await updateDoc(docRef, {
            fotos: arrayUnion(photoObj)
          });
        }

        // 3. Atualizar localmente
        setSelectedSolicitacao((prev: any) => ({
          ...prev,
          fotos: updatedFotos
        }));

        showToast(`${files.length} foto(s) anexada(s) com sucesso!`, "sucesso");
      } else {
        const errorMsg = dataUpload.errors && dataUpload.errors.length > 0 
          ? dataUpload.errors.join(", ") 
          : "Erro desconhecido no servidor de arquivos.";
        showToast("Erro ao salvar as fotos: " + errorMsg, "erro");
      }
    } catch (err: any) {
      console.error("Erro ao fazer upload da foto:", err);
      showToast("Erro ao anexar imagem: " + err.message, "erro");
    } finally {
      setUploading(false);
      setShowPickerModal(false);
    }
  };

  const iniciarCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      setCameraStream(stream);
      setIsCameraActive(true);
      setShowPickerModal(false);
    } catch (err) {
      console.error("Erro ao acessar a câmera: ", err);
      showToast("Não foi possível abrir a câmera interna. Usando seletor do sistema.", "erro");
      setShowPickerModal(false);
      setTimeout(() => {
        document.getElementById("input-camera")?.click();
      }, 300);
    }
  };

  const pararCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const capturarFoto = () => {
    const video = document.getElementById("webcam-video") as HTMLVideoElement;
    if (video) {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `foto-camera-${Date.now()}.jpg`, { type: "image/jpeg" });
            uploadFiles([file]);
            pararCamera();
          }
        }, "image/jpeg", 0.9);
      }
    }
  };

  useEffect(() => {
    if (isCameraActive && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [isCameraActive, cameraStream]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const filteredSolicitacoes = solicitacoes.filter(s => 
    s.address.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.type && s.type.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getRiscoBadge = (risco: string) => {
    switch (risco) {
      case "Alto": return "bg-red-50 text-red-700 border-red-200";
      case "Médio": return "bg-orange-50 text-orange-700 border-orange-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  if (loading || !user || !tecnicoData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="text-xl font-bold text-emerald-800 animate-pulse flex items-center gap-2">
          <span>🌳</span> Carregando Painel Técnico...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-emerald-850 bg-gradient-to-r from-emerald-800 to-teal-800 text-white shadow-md border-b border-emerald-900 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌲</span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Poda Digital</h1>
              <p className="text-xs text-emerald-200 font-semibold uppercase tracking-wider">Secretaria Municipal de Meio Ambiente</p>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-white">{tecnicoData.nome}</p>
              <p className="text-xs text-emerald-200 font-medium">Registro: {tecnicoData.registro || "CRBio / CREA-SP"}</p>
            </div>
            
            <button 
              onClick={efetuarLogout} 
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-850 text-white text-xs font-bold transition-all border border-emerald-600/50 shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Split */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Requests List (4 cols) */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col max-h-[calc(100vh-140px)] min-h-[500px]">
          
          {/* Header & Search */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 rounded-t-2xl">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-emerald-600" />
                Vistorias Pendentes
              </h2>
              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                {filteredSolicitacoes.length} chamados
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por endereço ou protocolo..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 w-full border border-slate-300 rounded-lg text-xs font-medium focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 bg-white"
              />
            </div>
          </div>

          {/* List Body */}
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {loadingDados ? (
              <p className="text-center py-8 text-xs text-slate-500 font-semibold animate-pulse">Carregando vistorias...</p>
            ) : filteredSolicitacoes.length === 0 ? (
              <div className="text-center py-12 px-4">
                <span className="text-3xl block mb-2">✅</span>
                <p className="text-xs text-slate-400 font-bold">Nenhuma vistoria pendente no momento.</p>
                <p className="text-[10px] text-slate-400 mt-1">Ótimo trabalho! Toda a fila foi regularizada.</p>
              </div>
            ) : (
              filteredSolicitacoes.map((item) => {
                const isSelected = selectedSolicitacao?.id === item.id;
                const dataCriacao = item.createdAt?.toDate().toLocaleDateString("pt-BR") || "Data indisponível";
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedSolicitacao({ ...item, originalType: item.originalType || item.type })}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-2 ${
                      isSelected 
                        ? "bg-emerald-50/70 border-emerald-500 shadow-sm" 
                        : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">#{item.id.substring(0, 8)}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.status === 'Em Análise' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      
                      <h3 className="font-bold text-xs text-slate-800 truncate">{item.address}</h3>
                      
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 font-semibold">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {dataCriacao}
                        </span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">{item.type}</span>
                      </div>

                      {item.risco && item.risco !== "Nenhum risco aparente" && (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold bg-red-50 text-red-700 border border-red-150 px-2 py-0.5 rounded mt-1">
                          🚨 Risco: {item.risco.length > 25 ? `${item.risco.substring(0, 25)}...` : item.risco}
                        </span>
                      )}
                    </div>
                    <ChevronRight className={`w-4 h-4 mt-1 transition-transform flex-shrink-0 ${isSelected ? "text-emerald-600 translate-x-1" : "text-slate-400"}`} />
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Column: Detail & Evaluation Form (8 cols) */}
        <main className="lg:col-span-8 flex flex-col">
          {selectedSolicitacao ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col flex-1">
              
              {/* Request Banner / Header */}
              <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 uppercase bg-slate-200 px-2 py-0.5 rounded">Protocolo #{selectedSolicitacao.id.substring(0, 8)}</span>
                    {selectedSolicitacao.tipoArea === "APP / Rural" && (
                      <span className="bg-red-100 text-red-800 text-[10px] font-bold border border-red-200 px-2 py-0.5 rounded-full">
                        ⚠️ APP / Rural (CETESB)
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-800 mt-1">{selectedSolicitacao.address}</h2>
                </div>
                <button 
                  onClick={() => setSelectedSolicitacao(null)}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 bg-slate-200/50 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-300 w-max"
                >
                  Voltar
                </button>
              </div>

              {/* Detail Content (Scrollable) */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Warnings / Alerts */}
                {selectedSolicitacao.tipoArea === "APP / Rural" && (
                  <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex gap-3 text-red-850">
                    <span className="text-2xl mt-0.5">🛑</span>
                    <div className="text-xs">
                      <h4 className="font-extrabold text-red-900">Alerta de Competência Ambiental</h4>
                      <p className="mt-1 leading-relaxed font-semibold">O munícipe informou que a árvore está em **Área de Preservação Permanente (APP)** ou zona **Rural**. A liberação destas áreas é de atribuição e fiscalização da **CETESB**. Verifique as anuências oficiais anexadas e exija a respectiva licença estadual antes de assinar o deferimento.</p>
                    </div>
                  </div>
                )}

                {selectedSolicitacao.risco && selectedSolicitacao.risco !== "Nenhum risco aparente" && (
                  <div className="bg-red-50 border border-red-150 p-4 rounded-xl flex gap-3 text-red-800">
                    <span className="text-2xl mt-0.5">🚨</span>
                    <div className="text-xs">
                      <h4 className="font-extrabold text-red-900">Prioridade Máxima: Risco de Queda Declarado</h4>
                      <p className="mt-1 leading-relaxed font-medium">Motivo alegado pelo solicitante: <strong>"{selectedSolicitacao.risco}"</strong>. Avalie com extremo rigor a integridade morfológica e fitossanitária.</p>
                    </div>
                  </div>
                )}

                {/* Citizen Details */}
                <section className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Tipo de Serviço</span>
                    <span className="text-xs font-bold text-slate-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded inline-block mt-0.5">{selectedSolicitacao.type || "Não especificado"}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Localização Declarada</span>
                    <span className="text-xs font-semibold text-slate-700 block mt-0.5">{selectedSolicitacao.tipoArea || "Via pública / Urbana"}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Data de Entrada</span>
                    <span className="text-xs font-semibold text-slate-700 block mt-0.5">{selectedSolicitacao.createdAt?.toDate().toLocaleDateString("pt-BR") || "N/A"}</span>
                  </div>
                  {selectedSolicitacao.referencia && (
                    <div className="sm:col-span-2 md:col-span-3">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Ponto de Referência</span>
                      <span className="text-xs text-slate-700 mt-0.5 font-medium">{selectedSolicitacao.referencia}</span>
                    </div>
                  )}
                </section>

                {/* Attached Photos */}
                {(() => {
                  const fotosCidadao = selectedSolicitacao.fotos?.filter((f: any) => typeof f === "string" || (typeof f === "object" && f !== null && f.autor !== "tecnico")) || [];
                  if (fotosCidadao.length > 0) {
                    return (
                      <section className="space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Fotos anexadas pelo cidadão</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {fotosCidadao.map((f: any, i: number) => {
                            const urlStr = typeof f === "string" ? f : f.url;
                            const secureUrl = urlStr.startsWith("http://") ? urlStr.replace("http://", "https://") : urlStr;
                            return (
                              <button 
                                key={i} 
                                type="button"
                                onClick={() => setSelectedPreview(secureUrl)}
                                className="aspect-square rounded-xl border border-slate-200 overflow-hidden relative block hover:border-emerald-500 transition-all bg-slate-50 shadow-sm cursor-pointer"
                              >
                                <img src={secureUrl} alt="Foto anexo" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "https://placehold.co/300x300?text=Erro+Imagem"; }} />
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  }
                  return null;
                })()}

                {/* Google Maps Anchor */}
                {selectedSolicitacao.geolocalizacao && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0" />
                      <div className="text-xs">
                        <p className="font-bold text-blue-900">Coordenadas da árvore registradas no aplicativo</p>
                        <p className="text-[10px] text-blue-600 mt-0.5">Latitude: {selectedSolicitacao.geolocalizacao.lat.toFixed(5)} | Longitude: {selectedSolicitacao.geolocalizacao.lng.toFixed(5)}</p>
                      </div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps?q=${selectedSolicitacao.geolocalizacao.lat},${selectedSolicitacao.geolocalizacao.lng}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 active:bg-blue-800 transition-all flex items-center gap-1 shadow-sm border border-blue-700"
                    >
                      Mapa <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {/* Documento de Anuência do Proprietário */}
                {selectedSolicitacao.documentoAnuencia && (
                  <section className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Documento de Autorização (Anuência)</h3>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100/50 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-800 text-xs truncate">Carta de Anuência Assinada</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                            {selectedSolicitacao.documentoAnuencia.toLowerCase().includes(".pdf") || selectedSolicitacao.documentoAnuencia.toLowerCase().split('?')[0].endsWith(".pdf")
                              ? "Arquivo PDF" 
                              : "Imagem/Foto digitalizada"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        <a 
                          href={selectedSolicitacao.documentoAnuencia.startsWith("http://") ? selectedSolicitacao.documentoAnuencia.replace("http://", "https://") : selectedSolicitacao.documentoAnuencia}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs border border-slate-200 shadow-sm transition-all cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Visualizar
                        </a>
                        <a 
                          href={selectedSolicitacao.documentoAnuencia.startsWith("http://") ? selectedSolicitacao.documentoAnuencia.replace("http://", "https://") : selectedSolicitacao.documentoAnuencia}
                          download={`Anuencia_${selectedSolicitacao.id.substring(0, 8)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Baixar
                        </a>
                      </div>
                    </div>
                  </section>
                )}

                {/* Alteração de Categoria (Supressão para Poda) */}
                {selectedSolicitacao.originalType === "Solicitação de Supressão (Corte)" && (
                  <section className="bg-amber-50 border border-amber-250 p-4 rounded-2xl space-y-2.5 animate-fadeIn shadow-sm">
                    <div className="flex gap-2">
                      <span className="text-amber-600 text-base">🌳</span>
                      <div>
                        <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                          {selectedSolicitacao.type === "Solicitação de Poda de Árvore" 
                            ? "Categoria Alterada para Poda" 
                            : "Análise de Supressão / Corte"}
                        </h4>
                        <p className="text-[11px] text-amber-700 font-semibold leading-relaxed mt-0.5">
                          {selectedSolicitacao.type === "Solicitação de Poda de Árvore"
                            ? 'Você alterou a categoria deste chamado para Poda de Árvore. Esta alteração será registrada no banco de dados e no histórico ao assinar o laudo.'
                            : 'O cidadão solicitou a Supressão (Corte). Se após a inspeção você constatar que a remoção total não é necessária e apenas uma poda é suficiente, você pode alterar o tipo deste chamado:'}
                        </p>
                      </div>
                    </div>
                    <div className="pl-7">
                      {selectedSolicitacao.type === "Solicitação de Poda de Árvore" ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSolicitacao((prev: any) => prev ? { ...prev, type: "Solicitação de Supressão (Corte)" } : null);
                            showToast("Categoria revertida para Supressão (Corte)!", "sucesso");
                          }}
                          className="px-3 py-1.5 bg-white border border-amber-300 hover:border-amber-400 text-amber-900 text-[10px] font-bold rounded-lg transition-all shadow-sm cursor-pointer font-sans"
                        >
                          ↩️ Reverter para Supressão (Corte)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSolicitacao((prev: any) => prev ? { ...prev, type: "Solicitação de Poda de Árvore" } : null);
                            showToast("Categoria da solicitação alterada para Poda de Árvore!", "sucesso");
                          }}
                          className="px-3 py-1.5 bg-white border border-amber-300 hover:border-amber-400 text-amber-955 text-[10px] font-bold rounded-lg transition-all shadow-sm cursor-pointer font-sans"
                        >
                          🔄 Alterar Chamado para Poda de Árvore
                        </button>
                      )}
                    </div>
                  </section>
                )}

                {/* FORM & QUESTIONNAIRE FOR LAUDO */}
                <form onSubmit={handleSalvarLaudo} className="border-t border-slate-200 pt-6 space-y-6">
                  
                  {/* Section Title */}
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <ClipboardCheck className="w-6 h-6 text-emerald-600" />
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-sm">Laudo Técnico de Inspeção</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Preencha com o diagnóstico fitossanitário e parecer conclusivo.</p>
                    </div>
                  </div>

                  {/* Fotos da Vistoria (Adicionadas pelo Técnico) */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-emerald-700" /> Fotos da Vistoria no Local
                    </h4>
                    
                    {/* Mostrar fotos já enviadas pelo técnico para esta solicitação */}
                    {(() => {
                      const fotosTecnico = selectedSolicitacao.fotos?.filter((f: any) => typeof f === "object" && f !== null && f.autor === "tecnico") || [];
                      if (fotosTecnico.length > 0) {
                        return (
                          <div className="grid grid-cols-3 gap-3">
                            {fotosTecnico.map((fotoItem: any, i: number) => {
                              const secureUrl = fotoItem.url.startsWith("http://") ? fotoItem.url.replace("http://", "https://") : fotoItem.url;
                              return (
                                <button 
                                  key={i} 
                                  type="button"
                                  onClick={() => setSelectedPreview(secureUrl)}
                                  className="aspect-square rounded-lg border border-slate-200 overflow-hidden relative bg-white shadow-sm cursor-pointer hover:border-emerald-500 transition-all text-left"
                                >
                                  <img src={secureUrl} alt={`Foto Vistoria ${i}`} className="w-full h-full object-cover" />
                                  <span className="absolute bottom-1 right-1 bg-black/60 text-[8px] text-white px-1.5 py-0.5 rounded font-bold">
                                    {fotoItem.data}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        );
                      }
                      return <p className="text-[11px] text-slate-400 italic">Nenhuma foto de vistoria anexada por você ainda.</p>;
                    })()}

                    <button
                      type="button"
                      onClick={() => setShowPickerModal(true)}
                      disabled={uploading}
                      className="w-full flex items-center justify-center gap-2 px-3 py-3 border border-dashed border-slate-350 rounded-xl bg-white hover:bg-emerald-50/10 cursor-pointer transition-all duration-200 text-slate-500 hover:text-emerald-700 disabled:opacity-50"
                    >
                      {uploading ? (
                        <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Camera className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="text-xs font-bold">{uploading ? "Fazendo upload..." : "Adicionar Foto da Vistoria"}</span>
                    </button>

                    <input 
                      id="input-galeria" 
                      type="file" 
                      accept="image/*" 
                      multiple 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files) {
                          uploadFiles(Array.from(e.target.files));
                        }
                        e.target.value = "";
                      }} 
                    />
                    <input 
                      id="input-camera" 
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files) {
                          uploadFiles(Array.from(e.target.files));
                        }
                        e.target.value = "";
                      }} 
                    />
                  </div>

                  {/* Seção 0: Dados Gerais do Laudo de Vistoria */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                        📝 Dados Gerais da Vistoria
                      </h4>
                      
                      {/* Tab selector */}
                      <div className="flex bg-slate-200 p-0.5 rounded-lg shrink-0 w-full sm:w-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("publico");
                            setTipoImovel("");
                          }}
                          className={`flex-1 sm:flex-none text-[10px] font-extrabold px-3 py-1.5 rounded-md transition-all ${
                            activeTab === "publico"
                              ? "bg-white text-emerald-800 shadow-sm"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          🏛️ Área Pública (Municipal)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab("privado");
                            setTipoImovel("");
                          }}
                          className={`flex-1 sm:flex-none text-[10px] font-extrabold px-3 py-1.5 rounded-md transition-all ${
                            activeTab === "privado"
                              ? "bg-white text-emerald-800 shadow-sm"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          🏡 Área Privada / Inst.
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans">
                      <div>
                        <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Autorização para <span className="text-red-500">*</span></label>
                        <select 
                          value={autorizacaoPara} 
                          onChange={(e) => setAutorizacaoPara(e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                        >
                          <option value="">-- Selecione --</option>
                          <option value="Supressão">Supressão (Corte)</option>
                          <option value="Poda">Poda de Árvores</option>
                          <option value="Ambos">Ambos</option>
                        </select>
                      </div>

                      {activeTab === "publico" ? (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Tipo de Imóvel <span className="text-red-500">*</span></label>
                            <select 
                              value={tipoImovel} 
                              onChange={(e) => setTipoImovel(e.target.value)}
                              required={activeTab === "publico"}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="">-- Selecione --</option>
                              <option value="Público - Municipal">Público - Municipal</option>
                              <option value="Público - Estadual">Público - Estadual</option>
                              <option value="Público - Federal">Público - Federal</option>
                              <option value="Terreno público">Terreno público</option>
                              <option value="Praça">Praça</option>
                              <option value="Canteiro Central">Canteiro Central</option>
                              <option value="Escola">Escola</option>
                              <option value="UBS">UBS</option>
                              <option value="Outro">Outro</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Responsável <span className="text-red-500">*</span></label>
                            <select 
                              value={secretariaResponsavel} 
                              onChange={(e) => setSecretariaResponsavel(e.target.value)}
                              required={activeTab === "publico"}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="">-- Selecione --</option>
                              <option value="Requerente">Requerente</option>
                              <option value="Serviços Gerais">Serviços Gerais</option>
                              <option value="Educação">Educação</option>
                              <option value="Saúde">Saúde</option>
                              <option value="Esporte">Esporte</option>
                              <option value="Obras">Obras</option>
                              <option value="Assistência">Assistência</option>
                              <option value="Autarquia">Autarquia</option>
                              <option value="Outro responsável">Outro responsável</option>
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Tipo de Imóvel <span className="text-red-500">*</span></label>
                            <select 
                              value={tipoImovel} 
                              onChange={(e) => setTipoImovel(e.target.value)}
                              required={activeTab === "privado"}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="">-- Selecione --</option>
                              <option value="Residencial">Residencial</option>
                              <option value="Comercial">Comercial</option>
                              <option value="Industrial">Industrial</option>
                              <option value="Terreno">Terreno</option>
                              <option value="Institucional - Estadual">Institucional Público Estadual</option>
                              <option value="Institucional - Federal">Institucional Público Federal</option>
                              <option value="Outro">Outro</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Local da Intervenção <span className="text-red-500">*</span></label>
                            <select 
                              value={localIntervencao} 
                              onChange={(e) => setLocalIntervencao(e.target.value)}
                              required={activeTab === "privado"}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="">-- Selecione --</option>
                              <option value="Interno">Interno</option>
                              <option value="Externo">Externo</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Relação do Requerente <span className="text-red-500">*</span></label>
                            <select 
                              value={requerenteTipo} 
                              onChange={(e) => setRequerenteTipo(e.target.value)}
                              required={activeTab === "privado"}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="">-- Selecione --</option>
                              <option value="Proprietário">Proprietário</option>
                              <option value="Inquilino">Inquilino</option>
                              <option value="Outro">Outro</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Nome do Requerente <span className="text-red-500">*</span></label>
                            <input 
                              type="text" 
                              value={requerenteNome} 
                              onChange={(e) => setRequerenteNome(e.target.value)}
                              required={activeTab === "privado"}
                              placeholder="Nome completo..."
                              className="w-full px-3 py-2 border border-slate-350 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-655 uppercase mb-1">Telefone do Requerente <span className="text-red-500">*</span></label>
                            <input 
                              type="text" 
                              value={requerenteFone} 
                              onChange={(e) => setRequerenteFone(e.target.value)}
                              required={activeTab === "privado"}
                              placeholder="Celular/Fone..."
                              className="w-full px-3 py-2 border border-slate-350 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Seção 1: Diagnóstico por Árvore */}
                  <div className="space-y-6 font-sans">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Diagnóstico por Árvore ({arvoresLaudo.length})</h4>
                      <button
                        type="button"
                        onClick={adicionarArvore}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer font-sans"
                      >
                        ➕ Adicionar Árvore
                      </button>
                    </div>

                    {arvoresLaudo.map((tree, idx) => (
                      <div key={tree.id || idx} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-6 shadow-sm relative">
                        {arvoresLaudo.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removerArvoreLaudo(tree.id)}
                            className="absolute top-4 right-4 text-xs font-bold text-red-600 hover:text-red-800 transition-colors p-1 hover:bg-red-50 rounded-lg cursor-pointer"
                          >
                            ❌ Remover Árvore
                          </button>
                        )}

                        <div className="border-b border-slate-100 pb-2">
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1 font-sans">Identificador da Árvore (Ex: Árvore 1, Oiti 2)</label>
                          <input
                            type="text"
                            value={tree.identificador}
                            onChange={(e) => atualizarArvoreLaudo(tree.id, "identificador", e.target.value)}
                            required
                            className="px-3 py-2 border border-slate-350 rounded-lg text-xs font-semibold text-slate-800 bg-slate-50/50 w-full sm:max-w-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>

                        {/* 1. Características Dendrométricas */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-sans">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Espécie <span className="text-red-500">*</span></label>
                            <input
                              type="text"
                              placeholder="Ex: Oiti (Licania tomentosa)"
                              value={tree.especie}
                              onChange={(e) => atualizarArvoreLaudo(tree.id, "especie", e.target.value)}
                              required
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">DAP aprox. (cm) <span className="text-red-500">*</span></label>
                            <input
                              type="number"
                              placeholder="Ex: 30"
                              value={tree.dap}
                              onChange={(e) => atualizarArvoreLaudo(tree.id, "dap", e.target.value)}
                              required
                              min="1"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Altura aprox. (m) <span className="text-red-500">*</span></label>
                            <input
                              type="number"
                              placeholder="Ex: 7"
                              value={tree.altura}
                              onChange={(e) => atualizarArvoreLaudo(tree.id, "altura", e.target.value)}
                              required
                              min="1"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                        </div>

                        {/* Inclinação */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 font-sans">
                          <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Inclinação (graus)</label>
                            <input
                              type="number"
                              placeholder="Ex: 0"
                              value={tree.inclinacao}
                              onChange={(e) => atualizarArvoreLaudo(tree.id, "inclinacao", e.target.value)}
                              min="0"
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Grau de Risco Fitossanitário/Queda <span className="text-red-500">*</span></label>
                            <select
                              value={tree.grauRisco}
                              onChange={(e) => atualizarArvoreLaudo(tree.id, "grauRisco", e.target.value)}
                              required
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                            >
                              <option value="Nenhum">Nenhum Risco</option>
                              <option value="Baixo">Risco Baixo</option>
                              <option value="Médio">Risco Médio</option>
                              <option value="Alto">Risco Alto</option>
                              <option value="Iminente">Risco Iminente</option>
                            </select>
                          </div>
                        </div>

                        {/* 2. Questionário Fitossanitário */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 font-sans">
                          <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Avaliação Visual e de Conflitos</h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                              <span className="font-semibold text-slate-700">Fiação elétrica próxima ou em conflito?</span>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "fiacaoProxima", true)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.fiacaoProxima === true ? "bg-red-50 text-red-700 border-red-300" : "bg-white text-slate-500 border-slate-200"}`}>Sim</button>
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "fiacaoProxima", false)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.fiacaoProxima === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}>Não</button>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                              <span className="font-semibold text-slate-700">Danos estruturais a muros/calçada/rede?</span>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "danosEstruturais", true)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.danosEstruturais === true ? "bg-red-50 text-red-700 border-red-300" : "bg-white text-slate-500 border-slate-200"}`}>Sim</button>
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "danosEstruturais", false)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.danosEstruturais === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}>Não</button>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                              <span className="font-semibold text-slate-700">Presença visível de pragas ou cupins ativos?</span>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "pragasCupins", true)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.pragasCupins === true ? "bg-red-50 text-red-700 border-red-300" : "bg-white text-slate-500 border-slate-200"}`}>Sim</button>
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "pragasCupins", false)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.pragasCupins === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}>Não</button>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                              <span className="font-semibold text-slate-700">Tronco oco, cavidades ou podridão?</span>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "troncoOco", true)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.troncoOco === true ? "bg-red-50 text-red-700 border-red-300" : "bg-white text-slate-500 border-slate-200"}`}>Sim</button>
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "troncoOco", false)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.troncoOco === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}>Não</button>
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100 col-span-1 md:col-span-2">
                              <span className="font-semibold text-slate-700">Árvore morta ou em declínio biológico severo?</span>
                              <div className="flex gap-2">
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "arvoreMorta", true)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.arvoreMorta === true ? "bg-red-50 text-red-700 border-red-300" : "bg-white text-slate-500 border-slate-200"}`}>Sim</button>
                                <button type="button" onClick={() => atualizarArvoreLaudo(tree.id, "arvoreMorta", false)} className={`px-2.5 py-1 rounded text-xs font-bold border transition-all ${tree.arvoreMorta === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}>Não</button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 3. Critérios de Laudo Detalhados */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 font-sans">
                          <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Critérios Fitossanitários, Obras e Emergência</h5>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2">
                              <span className="font-bold text-slate-500 block uppercase text-[9px] text-emerald-800">Incompatibilidades</span>
                              <div className="space-y-1">
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.incompatibilidadeCalcada} onChange={(e) => atualizarArvoreLaudo(tree.id, "incompatibilidadeCalcada", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Estragos na calçada</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.incompatibilidadeEsgotoAgua} onChange={(e) => atualizarArvoreLaudo(tree.id, "incompatibilidadeEsgotoAgua", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Rede de esgoto/água</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.incompatibilidadeDanosConstrucao} onChange={(e) => atualizarArvoreLaudo(tree.id, "incompatibilidadeDanosConstrucao", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Danos em estruturas</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.incompatibilidadePassagemPedestres} onChange={(e) => atualizarArvoreLaudo(tree.id, "incompatibilidadePassagemPedestres", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Obstáculo a pedestres</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.incompatibilidadePorteEspecie} onChange={(e) => atualizarArvoreLaudo(tree.id, "incompatibilidadePorteEspecie", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Porte ou toxicidade inadequados</span></label>
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2">
                              <span className="font-bold text-slate-500 block uppercase text-[9px] text-emerald-800">Estado Fitossanitário</span>
                              <div className="space-y-1">
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.fitossanitarioParasitas} onChange={(e) => atualizarArvoreLaudo(tree.id, "fitossanitarioParasitas", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Atacada por plantas parasitas</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.fitossanitarioApodrecimento} onChange={(e) => atualizarArvoreLaudo(tree.id, "fitossanitarioApodrecimento", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Apodrecimento por doenças</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.fitossanitarioSenescente} onChange={(e) => atualizarArvoreLaudo(tree.id, "fitossanitarioSenescente", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Debilitada por podas/Senescente</span></label>
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2">
                              <span className="font-bold text-slate-500 block uppercase text-[9px] text-emerald-800">Obras & Projetos</span>
                              <div className="space-y-1">
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.obrasImplantacao} onChange={(e) => atualizarArvoreLaudo(tree.id, "obrasImplantacao", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Obras/atividades no local</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.obrasVeiculos} onChange={(e) => atualizarArvoreLaudo(tree.id, "obrasVeiculos", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Acesso/saída de veículos</span></label>
                              </div>
                            </div>

                            <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-2">
                              <span className="font-bold text-slate-500 block uppercase text-[9px] text-emerald-800">Situação de Emergência</span>
                              <div className="space-y-1">
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.emergenciaRiscoPop} onChange={(e) => atualizarArvoreLaudo(tree.id, "emergenciaRiscoPop", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Risco à vida ou ao patrimônio</span></label>
                                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700"><input type="checkbox" checked={tree.emergenciaGalhosCaindo} onChange={(e) => atualizarArvoreLaudo(tree.id, "emergenciaGalhosCaindo", e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500" /> <span>Galhos ou copa caindo</span></label>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 4. Decisão e Recomendações Específicas por Árvore */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-slate-650 uppercase mb-1">Recomendação por Árvore <span className="text-red-500">*</span></label>
                              <select
                                value={tree.decisaoFinal}
                                onChange={(e) => atualizarArvoreLaudo(tree.id, "decisaoFinal", e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                              >
                                <option value="">-- Selecione --</option>
                                <option value="Poda Autorizada">Poda Autorizada</option>
                                <option value="Supressão Autorizada">Supressão Autorizada</option>
                                <option value="Manter em Observação">Manter em Observação</option>
                                <option value="Não Autorizado (Indeferido)">Não Autorizado (Indeferido)</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-slate-650 uppercase mb-1">Parecer / Descrição de Inspeção da Árvore <span className="text-red-500">*</span></label>
                              <input
                                type="text"
                                placeholder="Observações fitossanitárias ou justificativas específicas..."
                                value={tree.parecerTecnico}
                                onChange={(e) => atualizarArvoreLaudo(tree.id, "parecerTecnico", e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                              />
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-200/50">
                            <label className="block text-xs font-bold text-slate-600 uppercase">Tipos de Ação / Intervenções Recomendadas</label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
                              <div>
                                <label className="block text-xs font-semibold text-slate-750 mb-0.5">Poda - Formação / Condução</label>
                                <input type="text" placeholder="Especificar detalhes..." value={tree.podaFormacaoConducao || ""} onChange={(e) => atualizarArvoreLaudo(tree.id, "podaFormacaoConducao", e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none" />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-750 mb-0.5">Poda - Limpeza</label>
                                <input type="text" placeholder="Especificar detalhes..." value={tree.podaLimpeza || ""} onChange={(e) => atualizarArvoreLaudo(tree.id, "podaLimpeza", e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none" />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-750 mb-0.5">Poda - Adequação</label>
                                <input type="text" placeholder="Especificar detalhes..." value={tree.podaAdequacao || ""} onChange={(e) => atualizarArvoreLaudo(tree.id, "podaAdequacao", e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none" />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-750 mb-0.5">Poda - Emergencial</label>
                                <input type="text" placeholder="Especificar detalhes..." value={tree.podaEmergencial || ""} onChange={(e) => atualizarArvoreLaudo(tree.id, "podaEmergencial", e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none" />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-slate-750 mb-0.5">Poda - Levantamento de Copa</label>
                                <input type="text" placeholder="Especificar detalhes..." value={tree.podaLevantamentoCopa || ""} onChange={(e) => atualizarArvoreLaudo(tree.id, "podaLevantamentoCopa", e.target.value)} className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:outline-none" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Material Complementar */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 font-sans">
                    <span className="text-xs font-semibold text-slate-700">Possui material complementar anexo?</span>
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => setMaterialComplementarAnexo(true)}
                        className={`px-3 py-1 rounded text-xs font-bold border transition-all ${materialComplementarAnexo === true ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}
                      >
                        Sim
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setMaterialComplementarAnexo(false)}
                        className={`px-3 py-1 rounded text-xs font-bold border transition-all ${materialComplementarAnexo === false ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-white text-slate-500 border-slate-200"}`}
                      >
                        Não
                      </button>
                    </div>
                  </div>

                  {/* Plano de Substituição / Plantio */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5 font-sans">
                      🌱 Plano de Substituição / Plantio
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-sans">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Qtd. Árvores Suprimidas</label>
                        <input 
                          type="number" 
                          placeholder="Ex: 1" 
                          value={supressaoQtdSubstituicao} 
                          onChange={(e) => setSupressaoQtdSubstituicao(e.target.value)}
                          min="0"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Qtd. Mudas Substitutas</label>
                        <input 
                          type="number" 
                          placeholder="Ex: 2" 
                          value={substituicaoQtd} 
                          onChange={(e) => setSubstituicaoQtd(e.target.value)}
                          min="0"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Porte das Mudas</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Pequeno / Médio" 
                          value={substituicaoPorte} 
                          onChange={(e) => setSubstituicaoPorte(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Outras Observações de Campo (Checkboxes) */}
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-200 pb-1.5 flex items-center gap-1.5 font-sans">
                      🔍 Outras Observações de Campo
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-sans">
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsArvoreVizinho} onChange={(e) => setObsArvoreVizinho(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Árvore de vizinho</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsArvoreDivisa} onChange={(e) => setObsArvoreDivisa(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Árvore na divisa</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsAbelhasComFerrao} onChange={(e) => setObsAbelhasComFerrao(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Abelhas com ferrão</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsAbelhasSemFerrao} onChange={(e) => setObsAbelhasSemFerrao(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Abelhas sem ferrão</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsNinhoAguardar} onChange={(e) => setObsNinhoAguardar(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Ninho (aguardar desocupação)</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsAumentarRecorteCalcada} onChange={(e) => setObsAumentarRecorteCalcada(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Aumentar recorte da calçada</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsEnderecoIncompleto} onChange={(e) => setObsEnderecoIncompleto(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Endereço incompleto</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsEnderecoErrado} onChange={(e) => setObsEnderecoErrado(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Endereço errado</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsEnderecoNaoEncontrado} onChange={(e) => setObsEnderecoNaoEncontrado(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Endereço não encontrado</span>
                      </label>
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsPodaDrastica} onChange={(e) => setObsPodaDrastica(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Poda drástica de árvores</span>
                      </label>
                      {activeTab === "privado" && obsPodaDrastica && (
                        <div className="pl-6 pt-1 animate-fadeIn font-sans sm:col-span-3">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">Qtd. Árvores com Poda Drástica</label>
                          <input 
                            type="text" 
                            placeholder="Ex: 2"
                            value={podaDrasticaQtd} 
                            onChange={(e) => setPodaDrasticaQtd(e.target.value)}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs w-28 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      )}
                      <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                        <input type="checkbox" checked={obsAguardarFlorescimento} onChange={(e) => setObsAguardarFlorescimento(e.target.checked)} className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4" />
                        <span>Aguardar período de florescimento</span>
                      </label>
                    </div>
                  </div>

                  {/* part 3: Parecer, Decisão, Medidas Compensatórias */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Deliberação / Decisão Conclusiva <span className="text-red-500">*</span></label>
                      <select 
                        value={decisaoFinal}
                        onChange={(e) => setDecisaoFinal(e.target.value)}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 font-bold bg-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      >
                        <option value="">-- Selecione o parecer do laudo --</option>
                        <option value="Aprovado - Poda Autorizada">Aprovado: Poda de Manutenção/Limpeza Autorizada</option>
                        <option value="Aprovado - Supressão Autorizada">Aprovado: Supressão (Corte) Integral Autorizada</option>
                        <option value="Recusado - Indeferido">Recusado: Pedido Indeferido (Supressão/Poda Não Autorizada)</option>
                        <option value="Manter em Observação">Manter em Observação / Monitoramento Fitossanitário</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Justificativa e Parecer Técnico <span className="text-red-500">*</span></label>
                      <textarea 
                        rows={4}
                        placeholder="Insira as observações técnicas detalhadas sobre o diagnóstico do espécime arbóreo e justificativa do parecer..."
                        value={parecerTecnico}
                        onChange={(e) => setParecerTecnico(e.target.value)}
                        required
                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                      ></textarea>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Recomendação de Plantio Compensatório / Medidas Compensatórias</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Plantio de 1 muda de espécie nativa no mesmo local ou doação de 2 mudas ao Viveiro Municipal." 
                        value={compensacaoAmbiental}
                        onChange={(e) => setCompensacaoAmbiental(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium"
                      />
                    </div>

                    <div className="font-sans">
                      <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                        {activeTab === "publico" ? "Observações Gerais do Laudo" : "Anotações de Campo"}
                      </label>
                      <textarea 
                        rows={2}
                        placeholder={activeTab === "publico" ? "Observações adicionais gerais, se houver..." : "Anotações de campo, referências ou croqui..."}
                        value={activeTab === "publico" ? observacoesGerais : anotacoesCampo}
                        onChange={(e) => {
                          if (activeTab === "publico") {
                            setObservacoesGerais(e.target.value);
                          } else {
                            setAnotacoesCampo(e.target.value);
                          }
                        }}
                        className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none font-medium"
                      ></textarea>
                    </div>

                    <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Assinatura Digital (Profissional) <span className="text-red-500">*</span></label>
                        <input 
                          type="text" 
                          placeholder="Ex: Eng. Agrônomo Carlos Silva - CREA-SP 123456" 
                          value={assinaturaCrea}
                          onChange={(e) => setAssinaturaCrea(e.target.value)}
                          required
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs text-slate-900 bg-white placeholder-slate-400 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-medium italic"
                        />
                      </div>
                      
                      <button 
                        type="submit" 
                        disabled={isSaving}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-2.5 rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
                      >
                        {isSaving ? "Assinando e Salvando..." : "Assinar e Enviar Laudo Técnico"}
                      </button>
                    </div>
                  </div>
                </form>

              </div>
            </div>
          ) : (
            /* Empty State */
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center justify-center flex-1 min-h-[500px]">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-4 border border-emerald-100">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">Emissão de Parecer Técnico</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-2 leading-relaxed">Selecione um chamado da lista de vistorias pendentes à esquerda para inspecionar fotos, coordenadas, declarações do cidadão e preencher o laudo conclusivo.</p>
              <div className="mt-8 flex gap-4 text-left border-t border-slate-100 pt-6 w-full max-w-md">
                <div className="flex gap-2">
                  <div className="text-xl">📋</div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700">Censo e Laudo Integrados</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">As avaliações atualizam as solicitações em tempo real para os cidadãos no app.</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="text-xl">⚡</div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700">Encaminhamento Imediato</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">Aprovações seguem automaticamente para despacho de Ordem de Serviço à Terceirizada.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

      </div>

      {/* Modal: Camera / Gallery Selector */}
      {showPickerModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl transition-all max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm sm:text-base">Adicionar Foto</h3>
              <button 
                type="button"
                onClick={() => setShowPickerModal(false)} 
                className="text-slate-400 hover:text-slate-650 p-1.5 rounded-lg hover:bg-slate-200/50 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={iniciarCamera}
                className="flex flex-col items-center justify-center p-6 border border-slate-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50/20 group transition-all text-center cursor-pointer font-sans"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-50 group-hover:bg-emerald-100 flex items-center justify-center text-emerald-600 mb-3 transition-colors border border-emerald-100/50">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="font-bold text-xs sm:text-sm text-slate-800">Tirar Foto</span>
                <span className="text-[10px] text-slate-500 mt-1 font-medium">Usar a câmera</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  document.getElementById("input-galeria")?.click();
                }}
                className="flex flex-col items-center justify-center p-6 border border-slate-200 rounded-2xl hover:border-emerald-500 hover:bg-emerald-50/20 group transition-all text-center cursor-pointer font-sans"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center text-blue-600 mb-3 transition-colors border border-blue-100/50">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <span className="font-bold text-xs sm:text-sm text-slate-800">Galeria</span>
                <span className="text-[10px] text-slate-500 mt-1 font-medium">Escolher do celular</span>
              </button>
            </div>
            
            <div className="px-6 pb-6 pt-2 border-t border-slate-100">
              <button 
                type="button" 
                onClick={() => setShowPickerModal(false)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer font-sans"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Webcam capture stream */}
      {isCameraActive && (
        <div className="fixed inset-0 bg-slate-950/98 z-55 flex flex-col items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl bg-black flex flex-col items-center">
            <div className="relative w-full aspect-[3/4] bg-slate-900 flex items-center justify-center">
              <video 
                ref={videoRef}
                id="webcam-video"
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-6 border border-dashed border-white/20 rounded-2xl pointer-events-none"></div>
            </div>
            
            <div className="w-full bg-slate-900 p-6 flex items-center justify-between gap-4 font-sans">
              <button 
                type="button" 
                onClick={pararCamera}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              
              <button 
                type="button" 
                onClick={capturarFoto}
                className="w-16 h-16 rounded-full bg-white hover:bg-slate-100 flex items-center justify-center text-slate-900 shadow-lg border-4 border-slate-800 focus:outline-none transition-all transform active:scale-95 cursor-pointer"
                title="Capturar Foto"
              >
                <div className="w-5 h-5 rounded-full bg-red-500 animate-pulse"></div>
              </button>
              
              <div className="w-[72px]"></div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Fullscreen Preview */}
      {selectedPreview && (
        <div className="fixed inset-0 bg-slate-950/95 z-55 flex flex-col items-center justify-center p-4 animate-fadeIn">
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 font-sans">
            <span className="text-white text-xs font-bold bg-slate-900/60 px-3 py-1.5 rounded-full backdrop-blur-sm">
              Visualizando Anexo
            </span>
            <button 
              type="button"
              onClick={() => setSelectedPreview(null)} 
              className="text-white bg-slate-900/60 hover:bg-slate-900/80 p-2.5 rounded-full backdrop-blur-sm transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="max-w-full max-h-[85vh] flex items-center justify-center">
            <img 
              src={selectedPreview} 
              alt="Visualização do anexo" 
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl" 
            />
          </div>
        </div>
      )}
    </div>
  );
}
