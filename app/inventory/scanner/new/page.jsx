import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ScannerForm from '../ScannerForm';
import { getRouterFormOptions } from '../../router/getRouterFormOptions';

async function NewScannerContent() {
  const options = await getRouterFormOptions();
  return <ScannerForm options={options} />;
}

export default function NewScannerPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/scanner' },
          { label: 'New Scanner Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewScannerContent />
      </Suspense>
    </div>
  );
}