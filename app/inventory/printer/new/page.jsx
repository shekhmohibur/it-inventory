import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import PrinterForm from '../PrinterForm';
import { getRouterFormOptions } from '../../router/getRouterFormOptions';

async function NewPrinterContent() {
  const options = await getRouterFormOptions();
  return <PrinterForm options={options} />;
}

export default function NewPrinterPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/printer' },
          { label: 'New Printer Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewPrinterContent />
      </Suspense>
    </div>
  );
}