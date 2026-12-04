'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  ChevronDown,
  Server,
  X,
  Network,
  Puzzle,
  Users,
} from 'lucide-react';

const masterSubMenu = [
  { name: 'Company', href: '/master/company', icon: Building2 },
  { name: 'Department', href: '/master/department', icon: Network },
  { name: 'Section', href: '/master/section', icon: Puzzle },
  { name: 'Employee', href: '/master/employee', icon: Users },
];

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const isMasterActive = pathname.startsWith('/master');
  const [masterOpen, setMasterOpen] = useState(true);

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#16115E]/60 backdrop-blur-xs transition-opacity lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#16115E] text-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#3730AA]/50 px-6">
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
            className="rounded-lg p-1.5 text-indigo-200 hover:bg-[#3730AA] hover:text-white lg:hidden"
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
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
              pathname === '/'
                ? 'bg-[#3730AA] text-white shadow-sm ring-1 ring-[#FFC85C]/40'
                : 'text-indigo-200 hover:bg-[#3730AA]/40 hover:text-white'
            }`}
          >
            <LayoutDashboard
              className={`h-4 w-4 shrink-0 ${
                pathname === '/' ? 'text-[#FFC85C]' : 'text-indigo-300'
              }`}
            />
            Dashboard
          </Link>

          {/* 2. Master Dropdown */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setMasterOpen((prev) => !prev)}
              className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                isMasterActive
                  ? 'bg-[#3730AA]/70 text-white'
                  : 'text-indigo-200 hover:bg-[#3730AA]/40 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <FolderKanban
                  className={`h-4 w-4 shrink-0 ${
                    isMasterActive ? 'text-[#FFC85C]' : 'text-indigo-300'
                  }`}
                />
                Master
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  masterOpen ? 'rotate-180 text-[#FFC85C]' : 'text-indigo-300'
                }`}
              />
            </button>

            {/* Submenu Items */}
            {masterOpen && (
              <div className="ml-4 space-y-1 border-l border-[#3730AA] pl-3 pt-1">
                {masterSubMenu.map((sub) => {
                  const SubIcon = sub.icon;
                  const isSubActive = pathname === sub.href;

                  return (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={onClose}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                        isSubActive
                          ? 'bg-[#3730AA] text-white shadow-sm ring-1 ring-[#FFC85C]/40'
                          : 'text-indigo-200 hover:bg-[#3730AA]/40 hover:text-white'
                      }`}
                    >
                      <SubIcon
                        className={`h-4 w-4 shrink-0 ${
                          isSubActive ? 'text-[#FFC85C]' : 'text-indigo-300'
                        }`}
                      />
                      {sub.name}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </nav>
      </aside>
    </>
  );
}