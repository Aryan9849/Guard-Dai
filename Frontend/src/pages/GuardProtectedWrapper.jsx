import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GuardDataContext } from "../context/GuardContext";

const GuardProtectedWrapper = ({ children }) => {
  const { token, isLoading } = useContext(GuardDataContext);
  const navigate = useNavigate();

  // ✅ Redirect in useEffect
  useEffect(() => {
    if (!isLoading && !token) {
      navigate("/guard/login");
    }
  }, [isLoading, token, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading guard data...</p>
      </div>
    );
  }

  // While redirecting, don’t render children
  if (!token) return null;

  return <>{children}</>;
};

export default GuardProtectedWrapper;