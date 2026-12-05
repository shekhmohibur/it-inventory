import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import UpsForm from '../UpsForm';
import { getUpsFormOptions } from '../getUpsFormActions';

async function NewUpsContent() {
  const options = await getUpsFormOptions();
  return <UpsForm options={options} />;
}

export default function NewUpsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/ups' },
          { label: 'Create UPS' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewUpsContent />
      </Suspense>
    </div>
  );
}