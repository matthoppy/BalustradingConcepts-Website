import { BALUSTRADE_TYPES, QUOTE_SERVICES, type QuotePrefill } from "@/content/quoteOptions";

const selectClass =
  "w-full px-4 py-2 bg-background border border-input focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors duration-300";

/** Service (required) and balustrade type (optional) for the quote forms. */
const QuoteServiceFields = ({ service, balustradeType }: QuotePrefill) => (
  <div className="grid sm:grid-cols-2 gap-4">
    <div>
      <label htmlFor="service" className="block text-sm font-medium text-foreground mb-1">
        Service <span className="text-red-500">*</span>
      </label>
      <select id="service" name="service" required defaultValue={service ?? ""} className={selectClass}>
        <option value="">What do you need?</option>
        {QUOTE_SERVICES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
    <div>
      <label htmlFor="balustradeType" className="block text-sm font-medium text-foreground mb-1">
        Balustrade type <span className="text-muted-foreground font-normal">(optional)</span>
      </label>
      <select id="balustradeType" name="balustradeType" defaultValue={balustradeType ?? ""} className={selectClass}>
        <option value="">Pick a style</option>
        {BALUSTRADE_TYPES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>
    </div>
  </div>
);

export default QuoteServiceFields;
