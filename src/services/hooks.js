import { useState, useEffect, useCallback } from 'react';
 
export function useAPI(apiFn, deps = []) {
  const [data, setData]         = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur]     = useState(null);
 
  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const res = await apiFn();
      setData(res);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }, deps);
 
  useEffect(() => { charger(); }, [charger]);
 
  return { data, chargement, erreur, recharger: charger };
}
 
export function useAction() {
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur]         = useState(null);
  const [succes, setSucces]         = useState(null);
 
  const executer = async (apiFn, onSucces) => {
    setChargement(true);
    setErreur(null);
    setSucces(null);
    try {
      const res = await apiFn();
      setSucces(res.message || 'Opération réussie');
      if (onSucces) onSucces(res);
      return res;
    } catch (err) {
      setErreur(err.message);
      throw err;
    } finally {
      setChargement(false);
    }
  };
 
  const reinitialiser = () => { setErreur(null); setSucces(null); };
 
  return { chargement, erreur, succes, executer, reinitialiser };
}
 