import { ClerkProvider } from "@clerk/clerk-react";
import { dark } from "@clerk/themes";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CLERK_PUBLISHABLE_KEY, isClerkConfigured } from "@/lib/clerk";

// Dark + neon-lime theme for all Clerk UI (sign-in/up modals, user button).
const clerkAppearance = {
  baseTheme: dark,
  variables: {
    colorPrimary: "#c0ff3e",
    colorText: "#f5f6f1",
    colorTextSecondary: "#a9ae9f",
    colorBackground: "#1b1f18",
    colorInputBackground: "#141712",
    colorInputText: "#f5f6f1",
    colorTextOnPrimaryBackground: "#141712",
    borderRadius: "0.75rem",
  },
};
import { HomePage } from "@/components/pages/HomePage";
import { DashboardPage } from "@/components/pages/DashboardPage";
import { AccountsPage } from "@/components/pages/AccountsPage";
import { TransferPage } from "@/components/pages/TransferPage";
import { HistoryPage } from "@/components/pages/HistoryPage";
import { ProfilePage } from "@/components/pages/ProfilePage";
import { ComingSoonPage } from "@/components/pages/ComingSoonPage";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/accounts" element={<AccountsPage />} />
      <Route path="/transfer" element={<TransferPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/soon/:slug" element={<ComingSoonPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const app = (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );

  if (!isClerkConfigured) return app;

  return (
    <ClerkProvider
      publishableKey={CLERK_PUBLISHABLE_KEY}
      appearance={clerkAppearance}
    >
      {app}
    </ClerkProvider>
  );
}
