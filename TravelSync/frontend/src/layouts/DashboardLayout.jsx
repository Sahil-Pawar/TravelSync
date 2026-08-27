import { useState } from "react";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import BottomNav from "../components/layout/BottomNav";
import Toast from "../components/layout/Toast";
import AnimatedTravelBackdrop from "../components/common/AnimatedTravelBackdrop";

function DashboardLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen relative bg-slate-50 text-slate-900 flex">
      {/* Living Animated Travel Canvas */}
      <AnimatedTravelBackdrop />

      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close sidebar backdrop"
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-40 lg:hidden transition-opacity duration-300"
        />
      )}

      {/* Static Fixed Frosted Glass Sidebar Drawer */}
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area - Permanently offset on desktop for fixed sidebar */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 relative z-10 transition-all">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="mt-4 sm:mt-6 flex-1">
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