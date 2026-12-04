import './globals.css';
import AppShell from '@/app/components/layout/AppShell';
import { ToastProvider } from '@/app/components/ui/ToastProvider';

export const metadata = {
  title: 'IT Inventory System',
  description: 'Responsive Hardware & Asset Management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <AppShell>{children}</AppShell>
        </ToastProvider>
      </body>
    </html>
  );
}