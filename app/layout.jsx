import './globals.css';
import AppShell from '@/app/components/layout/AppShell';

export const metadata = {
  title: 'IT Inventory System',
  description: 'Responsive Hardware & Asset Management',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}