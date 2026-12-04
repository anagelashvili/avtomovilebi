import Link from "next/link";

/** "Not found" inside the site: its layout already has the header and footer. */
export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="max-w-md text-center">
        <div className="text-6xl font-extrabold text-brand">404</div>
        <h1 className="mt-3 text-2xl font-bold">გვერდი ვერ მოიძებნა</h1>
        <p className="mt-2 text-muted">შესაძლოა ავტომობილი უკვე გაიყიდა ან ბმული შეცდომითაა აკრეფილი.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link href="/cars" className="inline-flex min-h-11 items-center rounded-[10px] bg-brand px-5 font-semibold text-white hover:bg-brand-dark hover:text-white">
            ავტომობილების ნახვა
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-[10px] border border-brand px-5 font-semibold hover:bg-brand-soft">
            მთავარი გვერდი
          </Link>
        </div>
      </div>
    </div>
  );
}
