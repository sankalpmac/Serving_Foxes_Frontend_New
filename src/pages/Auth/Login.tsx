import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { loginUser } from "../../api/authApi";
import markImage from "../../assets/serving-foxes-mark.png";
import LoginForm from "../../components/Auth/LoginForm";
import RequestAccessForm from "../../components/Auth/RequestAccessForm";
import type { RequestAccessData } from "../../components/Auth/RequestAccessForm";
import Tabs from "../../components/common/Tabs";
import { useAuth } from "../../context/AuthContext";
import type { LoginData } from "../../types";
import { handleApiError } from "../../utils/errorHandler";
import { homePath } from "../../utils/roles";

const TABS = [
  { value: "signin", label: "Sign in" },
  { value: "signup", label: "Request access" },
];

const Login = () => {
  const [activeTab, setActiveTab] = useState("signin");
  const [loginData, setLoginData] = useState<LoginData>({ email: "", password: "" });
  const [requestData, setRequestData] = useState<RequestAccessData>({ fullName: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const { user, login } = useAuth();
  const navigate = useNavigate();

  // Already signed in: go straight to the app.
  if (user) {
    return <Navigate to={user.status === "approved" ? homePath(user.role) : "/pending"} replace />;
  }

  const handleLoginChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRequestChange = (e: ChangeEvent<HTMLInputElement>) => {
    setRequestData({ ...requestData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await loginUser(loginData);
      const { accessToken, user } = response.data;

      login(accessToken, user);
      toast.success("Welcome back");

      if (user.status !== "approved") {
        navigate("/pending");
      } else {
        navigate(homePath(user.role));
      }
    } catch (error) {
      toast.error(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAccess = (e: FormEvent) => {
    e.preventDefault();
    // The backend has no sign-up API yet. This will call it once it is added.
    toast.info("Request access is not available yet. Please ask an admin for an account.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src={markImage} alt="" className="mb-3 size-12" />
          <p className="font-display text-xl font-semibold">Serving Foxes</p>
          <p className="text-sm text-muted-foreground">Operations workspace</p>
        </div>

        <div className="surface-panel p-6">
          <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === "signin" ? (
            <LoginForm formData={loginData} onChange={handleLoginChange} onSubmit={handleLogin} loading={loading} />
          ) : (
            <RequestAccessForm
              formData={requestData}
              onChange={handleRequestChange}
              onSubmit={handleRequestAccess}
              loading={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
