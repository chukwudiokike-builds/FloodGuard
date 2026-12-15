import { AREAS } from "@/lib/flood-data";

import { fieldInput, fieldLabel } from "./form-styles";

export function AreaSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor="area" className={fieldLabel}>
        Area
      </label>
      <select
        id="area"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={fieldInput}
      >
        <option value="" disabled>
          Choose your area
        </option>
        {AREAS.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>
    </div>
  );
}
