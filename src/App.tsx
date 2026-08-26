import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ShopProvider, useShop } from './context/ShopContext';
import { Navbar } from './components/Navbar';
import { DateNavigator } from './components/DateNavigator';
import { DailyDetailsView } from './components/DailyDetailsView';
import { InventoryRatesView } from './components/InventoryRatesView';
import { SupplierSection } from './components/SupplierSection';
import { DashboardView } from './components/DashboardView';
import { HistoryLedgerView } from './components/HistoryLedgerView';
import { BottomNavigation } from './components/BottomNavigation';
import { QuickSaleModal } from './components/QuickSaleModal';
import { RestockModal } from './components/RestockModal';
import { ReturnModal } from './components/ReturnModal';
import { ReceiptModal } from './components/ReceiptModal';
import { DueCollectionModal } from './components/DueCollectionModal';
import { DueReceiptModal } from './components/DueReceiptModal';
import { ClientFormModal } from './components/ClientFormModal';
import { ClientHistoryModal } from './components/ClientHistoryModal';
import { DailyPOSReportModal } from './components/DailyPOSReportModal';
import { SafetyThresholdModal } from './components/SafetyThresholdModal';
import { ExpenseModal } from './components/ExpenseModal';
import { SupplierModal } from './components/SupplierModal';
import { SupplierLedgerModal } from './components/SupplierLedgerModal';
import { SupplierPaymentModal } from './components/SupplierPaymentModal';
import { ProductModal } from './components/ProductModal';
import { BottomExpenseToggle } from './components/BottomExpenseToggle';
import { LoginModal } from './components/LoginModal';
import { SuperAdminModal } from './components/SuperAdminModal';
import { THEMES } from './utils/storage';

const MainLayout: React.FC = () => {
  const { theme, activeTab } = useShop();

  const themeConfig = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <div
      className={`min-h-screen text-slate-100 flex flex-col font-sans transition-colors duration-300 bg-gradient-to-b ${themeConfig.gradientBg}`}
    >
      {/* Top Fixed Header */}
      <Navbar />

      {/* Sticky Date Navigation Bar with 1-Click Picker */}
      <DateNavigator />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        {activeTab === 'daily' && <DailyDetailsView />}
        {activeTab === 'inventory' && <InventoryRatesView />}
        {activeTab === 'suppliers' && <SupplierSection />}
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'history' && <HistoryLedgerView />}
      </main>

      {/* Global Action Modals */}
      <QuickSaleModal />
      <RestockModal />
      <ReturnModal />
      <ReceiptModal />
      <DueCollectionModal />
      <DueReceiptModal />
      <ClientFormModal />
      <ClientHistoryModal />
      <DailyPOSReportModal />
      <SafetyThresholdModal />
      <ExpenseModal />
      <SupplierModal />
      <SupplierLedgerModal />
      <SupplierPaymentModal />
      <ProductModal />
      <LoginModal />
      <SuperAdminModal />

      {/* Floating Bottom-Right Daily Expense Hub / Toggle */}
      <BottomExpenseToggle />

      {/* Bottom Navigation for Mobile & Fast POS Action */}
      <BottomNavigation />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <MainLayout />
      </ShopProvider>
    </AuthProvider>
  );
}
