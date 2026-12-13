import { useState } from "react";
import { QUOTE_SERVICES, STYLES_BY_SERVICE, type QuotePrefill } from "@/content/quoteOptions";

const selectClass =
  "w-full px-4 py-2 bg-background border border-input focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors duration-300";

/**
 * Service (required). For glass and aluminium balustrades an optional style
 * question appears with only that service's styles.
 */
const QuoteServiceFields = ({ service: initialService, balustradeType }: QuotePrefill) => {
  const [service, setService] = useState(initialService ?? "");
  // Opened from a product page: that page's service only.
  const choices = initialService ? [initialService] : QUOTE_SERVICES;
  const styles = STYLES_BY_SERVICE[service];

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <div className={styles ? "" : "sm:col-span-2"}>
        <label htmlFor="service" className="block text-sm font-medium text-foreground mb-1">
          Service <span className="text-red-500">*</span>
        </label>
        <select
          id="service"
          name="service"
          required
          value={service}
          onChange={(e) => setService(e.target.value)}
          className={selectClass}
        >
          {!initialService && <option value="">What do you need?</option>}
          {choices.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      {styles && (
        <div>
          <label htmlFor="balustradeType" className="block text-sm font-medium text-foreground mb-1">
            Style <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <select
            key={service}
            id="balustradeType"
            name="balustradeType"
            defaultValue={balustradeType && styles.includes(balustradeType) ? balustradeType : ""}
            className={selectClass}
          >
            <option value="">Not sure yet</option>
            {styles.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

export default QuoteServiceFields;
