import { ExternalLink, FileText, Mail, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type DocumentRecord = {
  title: string;
  issuer: string;
  field: string;
  number: string;
  copy?: { src: string; issued: string; width: number; height: number };
};

// Display the identifiers printed on the published copies. No live status is
// implied. Records without a public, up-to-date copy are available by enquiry.
const documents: DocumentRecord[] = [
  {
    title: "السجل التجاري",
    issuer: "وزارة التجارة",
    field: "الرقم الوطني الموحد",
    number: "7008158516",
    copy: { src: "/certificates/CRara.webp", issued: "7 أكتوبر 2020", width: 3300, height: 2275 },
  },
  {
    title: "شهادة الضريبة المضافة",
    issuer: "الهيئة العامة للزكاة والدخل",
    field: "رقم التسجيل الضريبي",
    number: "310771460800003",
    copy: { src: "/certificates/vat.webp", issued: "11 نوفمبر 2020", width: 2000, height: 2829 },
  },
  {
    title: "شهادة منشآت",
    issuer: "الهيئة العامة للمنشآت الصغيرة والمتوسطة",
    field: "رقم الشهادة",
    number: "26116304878",
    copy: { src: "/certificates/monshaat.webp", issued: "26 يناير 2026", width: 842, height: 595 },
  },
  {
    title: "عضوية غرفة الرياض",
    issuer: "غرفة الرياض",
    field: "رقم العضوية",
    number: "588671",
  },
  {
    title: "التأمينات الاجتماعية",
    issuer: "المؤسسة العامة للتأمينات الاجتماعية",
    field: "رقم الاشتراك",
    number: "601875632",
  },
  {
    title: "تسجيل الاستثمار",
    issuer: "وزارة الاستثمار",
    field: "رقم التسجيل",
    number: "24926246905",
  },
];

function DocumentAction({ record }: { record: DocumentRecord }) {
  const { title, copy, issuer } = record;
  const actionClass = "inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-700";

  if (!copy) {
    return (
      <a
        href={`mailto:info@pybcco.com?subject=${encodeURIComponent("استفسار عن " + title)}`}
        aria-label={`استفسر عن ${title} بالبريد الإلكتروني`}
        className={actionClass}
      >
        <Mail size={17} aria-hidden /> استفسر بالبريد
      </a>
    );
  }

  return (
    <Dialog>
      <DialogTrigger className={actionClass} aria-label={`عرض ${title}`}>
        <FileText size={17} aria-hidden /> عرض الوثيقة
      </DialogTrigger>
      <DialogContent
        dir="rtl"
        showCloseButton={false}
        className="max-h-[90dvh] w-[calc(100%-1.5rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl"
      >
        <DialogHeader className="flex-row items-center justify-between border-b border-stone-200 px-4 py-2 text-right sm:text-right">
          <DialogTitle className="text-base font-bold leading-7 text-stone-950 sm:text-lg">{title}</DialogTitle>
          <DialogClose
            aria-label="إغلاق نافذة الوثيقة"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-stone-100 text-black hover:bg-stone-200"
          >
            <X size={20} aria-hidden />
          </DialogClose>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-4" tabIndex={0} role="region" aria-label={title}>
          <DialogDescription className="mb-3 leading-6 text-stone-700">
            {issuer}، تاريخ الإصدار {copy.issued}
          </DialogDescription>
          <img
            src={copy.src}
            alt={`${title} لشركة بنيان الهرم للمقاولات`}
            width={copy.width}
            height={copy.height}
            className="h-auto w-full"
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-stone-200 px-3 py-2">
          <a href={copy.src} target="_blank" rel="noopener noreferrer" className={actionClass}>
            فتح الأصل <ExternalLink size={16} aria-hidden />
          </a>
          <DialogClose className="min-h-11 rounded-xl bg-gold px-5 font-bold text-black hover:bg-gold-400">
            إغلاق
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Certificates() {
  return (
    <section id="certificates" dir="rtl" aria-labelledby="documents-heading" className="scroll-mt-16 bg-stone-50 px-4 py-12 text-stone-950 sm:py-16">
      <div className="container-custom">
        <h2 id="documents-heading" className="text-2xl font-extrabold leading-relaxed sm:text-4xl">
          وثائق بنيان الهرم للمقاولات
        </h2>
        <p className="mb-6 mt-2 max-w-2xl leading-8 text-stone-700">
          يمكنك الاطلاع على النسخ المنشورة هنا، أو مراسلتنا للحصول على نسخة حديثة عند التعاقد.
        </p>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((record) => (
            <li key={record.title} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-x-2">
                <h3 className="font-extrabold">{record.title}</h3>
                <DocumentAction record={record} />
              </div>
              <div className="mt-1 flex flex-wrap justify-between gap-1 text-sm leading-6 text-stone-700">
                <span>{record.field}</span>
                <bdi dir="ltr" className="font-bold tabular-nums text-stone-900">{record.number}</bdi>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
