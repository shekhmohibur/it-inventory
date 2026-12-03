import Link from 'next/link';
import { Home, ChevronRight } from 'lucide-react';

export default function PageBreadcrumb({ items = [] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 print:hidden"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-[#3730AA]"
      >
        <Home className="h-3.5 w-3.5" />
        Dashboard
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            {item.href && !isLast ? (
              <Link href={item.href} className="transition hover:text-[#3730AA]">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'text-[#16115E]' : ''}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}