import React, { createContext, useContext, useState } from 'react';
import { getDistricts, getMandals, getVillages, resolveVillageDbId } from '../services/locationData';

const DEFAULT_SCOPE = {
  state: 'Andhra Pradesh',
  district: 'Nandyal',
  mandal: 'Uyyalawada Mandal',
  village: '', // '' = All Villages in selected Mandal
  villageId: ''
};

const LocationScopeContext = createContext(null);

export function LocationScopeProvider({ children }) {
  const [scope, setScopeState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('gss_location_scope') || 'null');
      if (saved && saved.state && saved.district && saved.mandal) return saved;
    } catch (_) {}
    return DEFAULT_SCOPE;
  });

  const saveScope = (next) => {
    localStorage.setItem('gss_location_scope', JSON.stringify(next));
    setScopeState(next);
  };

  const setState = (state) => {
    const districts = getDistricts(state);
    const district = districts[0] || '';
    const mandals = getMandals(state, district);
    const mandal = mandals[0] || '';
    saveScope({ state, district, mandal, village: '', villageId: '' });
  };

  const setDistrict = (district) => {
    const mandals = getMandals(scope.state, district);
    const mandal = mandals[0] || '';
    saveScope({ ...scope, district, mandal, village: '', villageId: '' });
  };

  const setMandal = (mandal) => {
    saveScope({ ...scope, mandal, village: '', villageId: '' });
  };

  const setVillage = (village) => {
    const villageId = village ? resolveVillageDbId(village) : '';
    saveScope({ ...scope, village, villageId });
  };

  const setAll = (next) => {
    saveScope({
      state: next.state || scope.state,
      district: next.district || scope.district,
      mandal: next.mandal || scope.mandal,
      village: next.village || '',
      villageId: next.village ? resolveVillageDbId(next.village) : ''
    });
  };

  return (
    <LocationScopeContext.Provider
      value={{
        scope,
        setState,
        setDistrict,
        setMandal,
        setVillage,
        setAll,
        villagesInMandal: getVillages(scope.state, scope.district, scope.mandal)
      }}
    >
      {children}
    </LocationScopeContext.Provider>
  );
}

export function useLocationScope() {
  return useContext(LocationScopeContext);
}
