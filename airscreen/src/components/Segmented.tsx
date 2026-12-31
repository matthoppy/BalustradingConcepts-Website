import type { ReactNode } from "react";

interface Props<T extends string> {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  className?: string;
}

/** A row of options with one picked. Radio buttons underneath, so arrow keys and screen readers work. */
export function Segmented<T extends string>({ legend, name, value, options, onChange, className = "" }: Props<T>) {
  return (
    <fieldset className={`segmented ${className}`}>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
