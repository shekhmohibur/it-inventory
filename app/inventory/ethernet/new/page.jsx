import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import EthernetForm from '../EthernetForm';
import { getRouterFormOptions } from '../../router/getRouterFormOptions';

async function NewEthernetContent() {
  const options = await getRouterFormOptions();
  return <EthernetForm options={options} />;
}

export default function NewEthernetPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/ethernet' },
          { label: 'New Switch Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewEthernetContent />
      </Suspense>
    </div>
  );
}