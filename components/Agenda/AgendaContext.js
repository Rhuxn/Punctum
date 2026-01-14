import React, {
  createContext,
  useState,
  useMemo,
  useRef,
  useEffect,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const AgendaContext = createContext();

const STORAGE_KEY = "@agenda_agendamentos";

export function AgendaProvider({ children }) {
  const [agendamentos, setAgendamentos] = useState([]);

  // Modal global de presença
  const [modalPresencaVisible, setModalPresencaVisible] = useState(false);
  const [agendamentoPresenca, setAgendamentoPresenca] = useState(null);

  // ✅ Guarda QUAL agendamento já disparou
  const modalPresencaDisparadoRef = useRef(null);

  /* ---------------------------------------------------------
     📥 CARREGAR AGENDAMENTOS (AsyncStorage)
  ---------------------------------------------------------- */
  useEffect(() => {
    const carregarAgendamentos = async () => {
      try {
        const dados = await AsyncStorage.getItem(STORAGE_KEY);
        if (dados) {
          setAgendamentos(JSON.parse(dados));
        }
      } catch (e) {
        console.log("Erro ao carregar agendamentos", e);
      }
    };

    carregarAgendamentos();
  }, []);

  /* ---------------------------------------------------------
     📤 SALVAR AGENDAMENTOS (AsyncStorage)
  ---------------------------------------------------------- */
  useEffect(() => {
    const salvarAgendamentos = async () => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(agendamentos)
        );
      } catch (e) {
        console.log("Erro ao salvar agendamentos", e);
      }
    };

    salvarAgendamentos();
  }, [agendamentos]);

  /* ---------------------------------------------------------
     ➕ Adicionar agendamento
  ---------------------------------------------------------- */
  const adicionarAgendamento = (item) => {
    setAgendamentos((prev) => [
      ...prev,
      {
        ...item,
        presencaConfirmada: null,
      },
    ]);
  };

  /* ---------------------------------------------------------
     ❌ Remover agendamento
  ---------------------------------------------------------- */
  const removerAgendamento = (item) => {
    setAgendamentos((prev) =>
      prev.filter(
        (ag) =>
          !(
            ag.cliente === item.cliente &&
            ag.servico === item.servico &&
            ag.data === item.data &&
            ag.hora === item.hora
          )
      )
    );
  };

  /* ---------------------------------------------------------
     ✔ Compareceu
  ---------------------------------------------------------- */
  const registrarPresenca = () => {
    if (!agendamentoPresenca) return;

    setAgendamentos((prev) =>
      prev.map((item) =>
        item.cliente === agendamentoPresenca.cliente &&
        item.data === agendamentoPresenca.data &&
        item.hora === agendamentoPresenca.hora
          ? { ...item, presencaConfirmada: true }
          : item
      )
    );

    setModalPresencaVisible(false);
    setAgendamentoPresenca(null);
  };

  /* ---------------------------------------------------------
     ❌ Não compareceu
  ---------------------------------------------------------- */
  const cancelarPresenca = () => {
    if (!agendamentoPresenca) return;

    setAgendamentos((prev) =>
      prev.map((item) =>
        item.cliente === agendamentoPresenca.cliente &&
        item.data === agendamentoPresenca.data &&
        item.hora === agendamentoPresenca.hora
          ? { ...item, presencaConfirmada: false }
          : item
      )
    );

    setModalPresencaVisible(false);
    setAgendamentoPresenca(null);
  };

  /* ---------------------------------------------------------
     🔧 Data + Hora → Date real
  ---------------------------------------------------------- */
  const parseDataHora = (data, hora) => {
    if (!data || !hora) return null;
    const [d, m, a] = data.split("/");
    const [h, min] = hora.split(":");
    return new Date(a, m - 1, d, h, min, 0, 0);
  };

  /* ---------------------------------------------------------
     ⏱️ DISPARO AUTOMÁTICO DO MODAL
  ---------------------------------------------------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      const agora = new Date();

      const pendentes = agendamentos
        .filter((item) => item.presencaConfirmada === null)
        .map((item) => ({
          ...item,
          dateObj: parseDataHora(item.data, item.hora),
        }))
        .filter((item) => item.dateObj && item.dateObj <= agora)
        .sort((a, b) => a.dateObj - b.dateObj);

      if (!pendentes.length) return;

      const proximo = pendentes[0];
      const chave = `${proximo.data}-${proximo.hora}-${proximo.cliente}`;

      if (
        modalPresencaDisparadoRef.current !== chave &&
        !modalPresencaVisible
      ) {
        modalPresencaDisparadoRef.current = chave;
        setAgendamentoPresenca(proximo);
        setModalPresencaVisible(true);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [agendamentos, modalPresencaVisible]);

  /* ---------------------------------------------------------
     📍 Filtragens (Agenda / Insights)
  ---------------------------------------------------------- */
  const { agendaDiaria, agendaSemanal, agendaMensal } = useMemo(() => {
    const hoje = new Date();
    const hojeStr = hoje.toLocaleDateString("pt-BR");

    const agendaDiaria = agendamentos.filter(
      (item) =>
        item.data === hojeStr && item.presencaConfirmada === null
    );

    const inicioSemana = new Date(hoje);
    inicioSemana.setDate(hoje.getDate() - hoje.getDay());
    inicioSemana.setHours(0, 0, 0, 0);

    const fimSemana = new Date(inicioSemana);
    fimSemana.setDate(inicioSemana.getDate() + 6);
    fimSemana.setHours(23, 59, 59, 999);

    const agendaSemanal = agendamentos.filter((item) => {
      const d = parseDataHora(item.data, item.hora);
      return (
        d &&
        d >= inicioSemana &&
        d <= fimSemana &&
        item.presencaConfirmada === null
      );
    });

    const agendaMensal = agendamentos.filter((item) => {
      const d = parseDataHora(item.data, item.hora);
      return (
        d &&
        d.getMonth() === hoje.getMonth() &&
        d.getFullYear() === hoje.getFullYear() &&
        item.presencaConfirmada === null
      );
    });

    return { agendaDiaria, agendaSemanal, agendaMensal };
  }, [agendamentos]);

  /* ---------------------------------------------------------
     PROVIDER
  ---------------------------------------------------------- */
  return (
    <AgendaContext.Provider
      value={{
        agendamentos,
        adicionarAgendamento,
        removerAgendamento,

        modalPresencaVisible,
        setModalPresencaVisible,

        agendamentoPresenca,
        setAgendamentoPresenca,

        registrarPresenca,
        cancelarPresenca,

        agendaDiaria,
        agendaSemanal,
        agendaMensal,
      }}
    >
      {children}
    </AgendaContext.Provider>
  );
}
