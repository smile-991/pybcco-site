import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function RenovationLinks() {
  return (
    <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-stone-950 px-5 py-6 text-right text-white sm:px-7">
      <div>
        <h2 className="text-xl font-extrabold">هل يشمل التجديد أكثر من جدار؟</h2>
        <p className="mt-2 max-w-xl text-sm leading-7 text-white/80">
          إذا كان مشروعك يشمل الأرضيات أو الأسقف أو السباكة، اطلب تسعير الأعمال معًا.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 text-sm font-bold">
        <Link to="/offers/?service=finishing#project-quote" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 text-black hover:bg-gold-400">
          تسعير التشطيب <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <Link to="/bathroom-renovation-riyadh/" className="inline-flex min-h-11 items-center px-2 hover:text-gold">
          ترميم الحمامات
        </Link>
      </div>
    </aside>
  );
}
