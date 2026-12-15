import {
  Briefcase,
  CalendarCheck2,
  Compass,
  Home,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Star,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { APP_CONFIG } from '../../config/appConfig';
import { useApp } from '../../context/AppContext';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { MemberSwitcher } from './MemberSwitcher';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/marketplace', label: 'Marketplace', icon: Compass },
  { to: '/sessions', label: 'My Sessions', icon: CalendarCheck2 },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/mentor-desk', label: 'Mentor Desk', icon: Briefcase },
];

export function AppLayout() {
  const { resetDemo } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const location = useLocation();

  const currentNav = NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = currentNav ? currentNav.label : 'SkillSwap';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <Link
          to="/"
          className="flex items-center gap-2.5 px-2.5 pb-7"
          onClick={() => setMobileMenuOpen(false)}
        >
          <Star className="h-5 w-5 text-[#111111]" strokeWidth={1.75} />
          <span className="text-[18px] font-semibold tracking-tight text-[#111111]">
            {APP_CONFIG.APP_NAME}
          </span>
        </Link>

        <nav className="space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-[#F5F6F8] font-semibold text-[#111111]'
                      : 'font-medium text-[#6B7280] hover:bg-[#F8F9FB] hover:text-[#111111]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#6B7280] transition hover:bg-[#F8F9FB] hover:text-[#111111]"
        >
          <Home className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Landing Page</span>
        </Link>

        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-left text-sm font-medium text-[#6B7280] transition hover:bg-rose-50 hover:text-rose-600"
        >
          <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>Reset Demo Data</span>
        </button>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FB] px-3.5 py-2.5 text-xs text-[#6B7280]">
          <span className="block font-medium text-[#111111]">
            Roll No: {APP_CONFIG.STUDENT_ROLL_NUMBER}
          </span>
          <span className="mt-0.5 block text-[11px]">LocalStorage Persistence</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-white text-[#111111]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E7EB] bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="animate-fade-in-overlay fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[#E5E7EB] bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-5 rounded-full p-1.5 text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#111111]"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#F8F9FB]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E7EB] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-full border border-[#E5E7EB] p-2 text-[#111111] transition hover:bg-[#F8F9FB] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <h1 className="text-lg font-semibold tracking-tight text-[#111111] sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <MemberSwitcher />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        description="This will restore all 4 demo members to 10 starting credits, reset initial offers and time slots, and clear all booked sessions and transaction history."
        confirmLabel="Yes, Reset Demo"
        variant="danger"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetDemo();
          setResetConfirmOpen(false);
          setMobileMenuOpen(false);
        }}
      />
    </div>
  );
}
