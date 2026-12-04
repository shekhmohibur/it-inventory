'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  Network,
  Puzzle,
  Users,
  HardDrive,
  Tag,
  ChevronDown,
  Server,
  X,
  Cpu,
  Layers,
  Microchip,
  CircuitBoard,
  MemoryStick,
  Database,
  Gpu,
  PlugZap,
  Boxes,
  Monitor,
  Router,
  Printer,
  ScanLine,
  Cable,
  Cog,
  BatteryCharging,
  Tv,
} from 'lucide-react';

const masterSubMenu = [
  { name: 'Company', href: '/master/company', icon: Building2 },
  { name: 'Department', href: '/master/department', icon: Network },
  { name: 'Section', href: '/master/section', icon: Puzzle },
  { name: 'Employee', href: '/master/employee', icon: Users },
];

const hardwareSubMenu = [
  { name: 'Brand', href: '/hardwares/brand', icon: Tag },
  { name: 'Model', href: '/hardwares/model', icon: Cpu },
  { name: 'Generation', href: '/hardwares/generation', icon: Layers },
  { name: 'Processor', href: '/hardwares/processor', icon: Microchip },
  { name: 'Motherboard', href: '/hardwares/motherboard', icon: CircuitBoard },
  { name: 'RAM', href: '/hardwares/ram', icon: MemoryStick },
  { name: 'Storage', href: '/hardwares/storage', icon: Database },
  { name: 'GPU', href: '/hardwares/gpu', icon: Gpu },
  { name: 'PSU', href: '/hardwares/psu', icon: PlugZap },
];

const inventorySubMenu = [
  { name: 'Computer', href: '/inventory/computer', icon: Monitor },
  { name: 'Router', href: '/inventory/router', icon: Router },
  { name: 'Printer', href: '/inventory/printer', icon: Printer },
  { name: 'Scanner', href: '/inventory/scanner', icon: ScanLine },
  { name: 'Ethernet', href: '/inventory/ethernet', icon: Cable },
  { name: 'Machine', href: '/inventory/machine', icon: Cog },
  { name: 'UPS', href: '/inventory/ups', icon: BatteryCharging },
  { name: 'Monitor', href: '/inventory/monitor', icon: Tv },
];

function SidebarAccordion({
  label,
  icon: Icon,
  isActive,
  isOpen,
  onToggle,
  items,
  pathname,
  onClose,
}) {
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-[#3730AA]/80 text-white shadow-xs'
            : 'text-indigo-200 hover:bg-[#3730AA]/40 hover:text-white'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon
            className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
              isActive ? 'text-[#FFC85C]' : 'text-indigo-300'
            }`}
          />
          {label}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ease-in-out ${
            isOpen ? 'rotate-180 text-[#FFC85C]' : 'text-indigo-300'
          }`}
        />
      </button>

      {/* Smooth CSS Grid Accordion */}
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div className="ml-4 space-y-1 border-l border-[#3730AA] pl-3 pt-1 pb-0.5">
            {items.map((sub) => {
              const SubIcon = sub.icon;
              const isSubActive = pathname === sub.href;

              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  onClick={onClose}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    isSubActive
                      ? 'translate-x-0.5 bg-[#3730AA] text-white shadow-sm ring-1 ring-[#FFC85C]/40'
                      : 'text-indigo-200 hover:translate-x-0.5 hover:bg-[#3730AA]/40 hover:text-white'
                  }`}
                >
                  <SubIcon
                    className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                      isSubActive ? 'text-[#FFC85C]' : 'text-indigo-300'
                    }`}
                  />
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const isMasterActive = pathname.startsWith('/master');
  const isHardwareActive = pathname.startsWith('/hardwares');
  const isInventoryActive = pathname.startsWith('/inventory');

  const [masterOpen, setMasterOpen] = useState(isMasterActive);
  const [hardwareOpen, setHardwareOpen] = useState(isHardwareActive);
  const [inventoryOpen, setInventoryOpen] = useState(isInventoryActive);

  // Keep active section expanded when navigating
  useEffect(() => {
    if (isMasterActive) setMasterOpen(true);
    if (isHardwareActive) setHardwareOpen(true);
    if (isInventoryActive) setInventoryOpen(true);
  }, [isMasterActive, isHardwareActive, isInventoryActive]);

  return (
    <>
      {/* Smooth Mobile Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-[#16115E]/60 backdrop-blur-xs transition-opacity duration-300 ease-in-out lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#16115E] text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 print:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#3730AA]/50 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF653F] text-white shadow-sm">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-white">
                IT Inventory
              </span>
              <span className="block text-[11px] font-medium text-[#FFC85C]">
                Asset Control
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-indigo-200 transition-colors duration-200 hover:bg-[#3730AA] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
          {/* 1. Dashboard */}
          <Link
            href="/"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              pathname === '/'
                ? 'bg-[#3730AA] text-white shadow-sm ring-1 ring-[#FFC85C]/40'
                : 'text-indigo-200 hover:bg-[#3730AA]/40 hover:text-white'
            }`}
          >
            <LayoutDashboard
              className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
                pathname === '/' ? 'text-[#FFC85C]' : 'text-indigo-300'
              }`}
            />
            Dashboard
          </Link>

          {/* 2. Master Dropdown */}
          <SidebarAccordion
            label="Master"
            icon={FolderKanban}
            isActive={isMasterActive}
            isOpen={masterOpen}
            onToggle={() => setMasterOpen((prev) => !prev)}
            items={masterSubMenu}
            pathname={pathname}
            onClose={onClose}
          />

          {/* 3. Hardwares Dropdown */}
          <SidebarAccordion
            label="Hardwares"
            icon={HardDrive}
            isActive={isHardwareActive}
            isOpen={hardwareOpen}
            onToggle={() => setHardwareOpen((prev) => !prev)}
            items={hardwareSubMenu}
            pathname={pathname}
            onClose={onClose}
          />

          {/* 4. IT Inventory Dropdown */}
          <SidebarAccordion
            label="IT Inventory"
            icon={Boxes}
            isActive={isInventoryActive}
            isOpen={inventoryOpen}
            onToggle={() => setInventoryOpen((prev) => !prev)}
            items={inventorySubMenu}
            pathname={pathname}
            onClose={onClose}
          />
        </nav>
      </aside>
    </>
  );
}