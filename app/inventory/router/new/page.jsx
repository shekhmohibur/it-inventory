import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import RouterForm from '../RouterForm';
import { getRouterFormOptions } from '../getRouterFormOptions';

async function NewRouterContent() {
  const options = await getRouterFormOptions();
  return <RouterForm options={options} />;
}

export default function NewRouterPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/router' },
          { label: 'New Router Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewRouterContent />
      </Suspense>
    </div>
  );
}