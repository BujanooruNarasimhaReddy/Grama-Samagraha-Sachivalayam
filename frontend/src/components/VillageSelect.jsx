import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  getStates,
  getDistricts,
  getMandals,
  getVillages,
  resolveVillageDbId,
  findLocationByDbId
} from '../services/locationData';
import { useLocationScope } from '../hooks/useLocationScope';

/**
 * 4-Level Cascading Selector: State -> District -> Mandal -> Village
 * Used across Registration, Dashboard, Complaints, Aadhaar, Ration, Agriculture,
 * Land & Revenue, Health, Welfare, Infrastructure, Green Village, Sanitation,
 * Housing, Women & Child, Education, Panchayat, Staff, GIS Map & Notifications.
 */
export default function VillageSelect({
  value,
  onChange,
  includeAll = false,
  compact = false,
  syncGlobal = false,
  title = 'Location Selection (State / District / Mandal / Village)'
}) {
  const globalCtx = useLocationScope();

  const initialLoc = () => {
    if (syncGlobal && globalCtx?.scope) {
      return {
        state: globalCtx.scope.state,
        district: globalCtx.scope.district,
        mandal: globalCtx.scope.mandal,
        village: globalCtx.scope.village
      };
    }
    if (value) {
      return findLocationByDbId(value);
    }
    if (globalCtx?.scope) {
      const vList = getVillages(globalCtx.scope.state, globalCtx.scope.district, globalCtx.scope.mandal);
      return {
        state: globalCtx.scope.state,
        district: globalCtx.scope.district,
        mandal: globalCtx.scope.mandal,
        village: includeAll ? globalCtx.scope.village : (globalCtx.scope.village || vList[0] || 'Uyyalawada')
      };
    }
    return {
      state: 'Andhra Pradesh',
      district: 'Nandyal',
      mandal: 'Uyyalawada Mandal',
      village: includeAll ? '' : 'Uyyalawada'
    };
  };

  const [loc, setLoc] = useState(initialLoc);

  useEffect(() => {
    if (syncGlobal && globalCtx?.scope) {
      setLoc({
        state: globalCtx.scope.state,
        district: globalCtx.scope.district,
        mandal: globalCtx.scope.mandal,
        village: globalCtx.scope.village
      });
    }
  }, [syncGlobal, globalCtx?.scope?.state, globalCtx?.scope?.district, globalCtx?.scope?.mandal, globalCtx?.scope?.village]);

  const states = getStates();
  const districts = getDistricts(loc.state);
  const mandals = getMandals(loc.state, loc.district);
  const villages = getVillages(loc.state, loc.district, loc.mandal);

  const emit = (next) => {
    setLoc(next);
    const dbId = next.village ? resolveVillageDbId(next.village) : '';
    if (syncGlobal && globalCtx) {
      globalCtx.setAll(next);
    }
    if (onChange) {
      onChange(dbId, { ...next, villageId: dbId });
    }
  };

  const handleStateChange = (state) => {
    const dList = getDistricts(state);
    const district = dList[0] || '';
    const mList = getMandals(state, district);
    const mandal = mList[0] || '';
    const vList = getVillages(state, district, mandal);
    const village = includeAll ? '' : (vList[0] || '');
    emit({ state, district, mandal, village });
  };

  const handleDistrictChange = (district) => {
    const mList = getMandals(loc.state, district);
    const mandal = mList[0] || '';
    const vList = getVillages(loc.state, district, mandal);
    const village = includeAll ? '' : (vList[0] || '');
    emit({ ...loc, district, mandal, village });
  };

  const handleMandalChange = (mandal) => {
    const vList = getVillages(loc.state, loc.district, mandal);
    const village = includeAll ? '' : (vList[0] || '');
    emit({ ...loc, mandal, village });
  };

  const handleVillageChange = (village) => {
    emit({ ...loc, village });
  };

  return (
    <div className={compact ? 'location-cascade-bar' : 'location-cascade-box'}>
      {!compact && title && (
        <div className="location-cascade-heading">
          <MapPin size={14} color="#0284c7" /> {title}
        </div>
      )}
      <div className={compact ? 'location-cascade-grid-compact' : 'location-cascade-grid'}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">State</label>
          <select className="form-control" value={loc.state} onChange={(e) => handleStateChange(e.target.value)}>
            {states.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">District</label>
          <select className="form-control" value={loc.district} onChange={(e) => handleDistrictChange(e.target.value)}>
            {districts.map((dt) => (
              <option key={dt} value={dt}>{dt}</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Mandal / Taluk</label>
          <select className="form-control" value={loc.mandal} onChange={(e) => handleMandalChange(e.target.value)}>
            {mandals.map((mn) => (
              <option key={mn} value={mn}>{mn}</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Village</label>
          <select className="form-control" value={loc.village} onChange={(e) => handleVillageChange(e.target.value)}>
            {includeAll && <option value="">All Villages ({villages.length})</option>}
            {villages.map((vg) => (
              <option key={vg} value={vg}>{vg}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
