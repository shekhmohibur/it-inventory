const badgeStyles = {
  available: 'bg-[#FFC85C]/30 text-[#16115E] ring-1 ring-[#FFC85C]',
  assigned: 'bg-[#3730AA]/15 text-[#3730AA] ring-1 ring-[#3730AA]/30',
  maintenance: 'bg-[#FF653F]/15 text-[#FF653F] ring-1 ring-[#FF653F]/30',
  retired: 'bg-[#16115E]/10 text-[#16115E] ring-1 ring-[#16115E]/20',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        badgeStyles[status] || badgeStyles.retired
      }`}
    >
      {status}
    </span>
  );
}