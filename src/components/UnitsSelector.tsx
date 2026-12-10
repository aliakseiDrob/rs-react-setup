import type { Units } from '../types/types';

interface UnitSelectorProps {
  units: Units;
  onChange: (units: Units) => void;
}

function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

export function UnitSelector({ units, onChange }: UnitSelectorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isUnits(e.target.value)) {
      onChange(e.target.value);
    }
  };

  return (
    <div className="unit-selector">
      <label htmlFor="units-select">Units</label>
      <select id="units-select" value={units} onChange={handleChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </div>
  );
}
