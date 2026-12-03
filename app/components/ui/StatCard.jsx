const variants = {
  dark: {
    border: 'border-t-4 border-t-[#16115E]',
    iconBg: 'bg-[#16115E]/10 text-[#16115E]',
  },
  primary: {
    border: 'border-t-4 border-t-[#3730AA]',
    iconBg: 'bg-[#3730AA]/10 text-[#3730AA]',
  },
  coral: {
    border: 'border-t-4 border-t-[#FF653F]',
    iconBg: 'bg-[#FF653F]/15 text-[#FF653F]',
  },
  gold: {
    border: 'border-t-4 border-t-[#FFC85C]',
    iconBg: 'bg-[#FFC85C]/25 text-[#16115E]',
  },
};

export default function StatCard({ title, value, icon: Icon, variant = 'primary' }) {
  const style = variants[variant] || variants.primary;

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${style.border}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-slate-500 sm:text-sm">
          {title}
        </span>
        {Icon && (
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 ${style.iconBg}`}
          >
            <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
          </div>
        )}
      </div>
      <p className="mt-2.5 text-2xl font-bold text-[#16115E] sm:mt-3 sm:text-3xl">
        {value}
      </p>
    </div>
  );
}