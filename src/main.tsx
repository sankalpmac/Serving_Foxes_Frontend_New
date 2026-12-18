import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import "./styles/styles.css";
import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
      <Toaster
        toastOptions={{
          classNames: {
            toast: "bg-background text-foreground border-border shadow-lg",
            description: "text-muted-foreground",
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
