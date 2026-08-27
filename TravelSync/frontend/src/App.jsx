import AppRoutes from "./routes/AppRoutes";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "./context/NotificationContext";

function App() {
  return (
    <NotificationProvider>
      <AppRoutes />
      {/* Global Modern Top-Center Toast Notification Center */}
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={12}
        containerClassName="mt-2"
        toastOptions={{
          duration: 4000,
          className: "glass-toast font-sans",
          style: {
            background: "rgba(15, 23, 42, 0.94)",
            color: "#ffffff",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)",
            padding: "14px 22px",
            borderRadius: "20px",
            fontSize: "14px",
            fontWeight: "600",
            maxWidth: "450px",
          },
          success: {
            duration: 4000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#ffffff",
            },
            style: {
              border: "1px solid rgba(16, 185, 129, 0.4)",
              boxShadow: "0 20px 40px -15px rgba(16, 185, 129, 0.25), 0 0 0 1px rgba(16, 185, 129, 0.2)",
            },
          },
          error: {
            duration: 4500,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
            style: {
              border: "1px solid rgba(239, 68, 68, 0.4)",
              boxShadow: "0 20px 40px -15px rgba(239, 68, 68, 0.25), 0 0 0 1px rgba(239, 68, 68, 0.2)",
            },
          },
        }}
      />
    </NotificationProvider>
  );
}

export default App;