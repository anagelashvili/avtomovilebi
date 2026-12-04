const field = "mt-1.5 min-h-12 w-full rounded-[10px] border border-field bg-white px-3.5 font-normal placeholder:text-[#8a97a8]";

/** Compact search: price and monthly payment, then "ნახვა". Sends a plain
 * GET to `action`, so it works without JavaScript. */
export function SearchBar({
  action = "/cars",
  price = "",
  monthly = "",
  className = "",
}: {
  action?: string;
  price?: string;
  monthly?: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      role="search"
      className={`grid gap-3 rounded-2xl border border-line bg-white p-3 shadow-[0_8px_24px_rgba(20,36,59,.06)] sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-2.5 ${className}`}
    >
      <label className="text-[13.5px] font-semibold sm:px-2 sm:pt-1.5">
        ფასი, მდე (₾)
        <input name="price_max" defaultValue={price} inputMode="numeric" placeholder="ნებისმიერი" className={field} />
      </label>
      <label className="text-[13.5px] font-semibold sm:px-2 sm:pt-1.5">
        თვიური გადასახადი, მდე (₾)
        <input name="monthly_max" defaultValue={monthly} inputMode="numeric" placeholder="ნებისმიერი" className={field} />
      </label>
      <button className="min-h-12 rounded-[10px] bg-brand px-8 font-semibold text-white hover:bg-brand-dark sm:mb-1 sm:mr-1">ნახვა</button>
    </form>
  );
}
