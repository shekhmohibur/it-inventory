import { Suspense } from 'react';
import PageBreadcrumb from '@/app/components/ui/PageBreadcrumb';
import ComputerForm from '../ComputerForm';
import { getComputerFormOptions } from '../getFormOptions';

async function NewComputerContent() {
  const options = await getComputerFormOptions();
  return <ComputerForm options={options} />;
}

export default function NewComputerPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        items={[
          { label: 'Inventory', href: '/inventory/computer' },
          { label: 'New Computer Asset' },
        ]}
      />

      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white" />}>
        <NewComputerContent />
      </Suspense>
    </div>
  );
}