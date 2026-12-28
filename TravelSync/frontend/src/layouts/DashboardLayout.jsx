import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import BottomNav from "../components/layout/BottomNav";
import Toast from "../components/layout/Toast";
import AnimatedTravelBackdrop from "../components/common/AnimatedTravelBackdrop";

function DashboardLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen relative bg-[#F8FAFC] text-[#172B3A] flex">
      {/* Subtle ambient ocean & sky backdrop */}
      <AnimatedTravelBackdrop />

      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar backdrop"
          className="fixed inset-0 bg-[#172B3A]/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Fixed Sidebar Drawer */}
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 relative z-10 transition-all">
        <div className="sticky top-0 z-30 px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-4">
          <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        </div>

        <main className="px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-24 lg:pb-10 flex-1 animate-page-enter">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav />

      <Toast />
    </div>
  );
}

export default DashboardLayout;
