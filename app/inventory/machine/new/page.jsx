import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import MachineForm from '../MachineForm';
import { getRouterFormOptions } from '../../router/getRouterFormOptions';

async function NewMachineContent() {
  const options = await getRouterFormOptions();
  return <MachineForm options={options} />;
}

export default function NewMachinePage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/machine' },
          { label: 'New Punch Machine' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewMachineContent />
      </Suspense>
    </div>
  );
}