import React, { useContext } from "react";
import { ClientDataContext } from "../context/ClientContext";
import { useNavigate } from "react-router-dom";

const ClientProtectedWrapper = ({ children }) => {
  const { token, isLoading } = useContext(ClientDataContext);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading client data...</p>
      </div>
    );
  }

  if (!token) {
    navigate("/client/login");
    return null;
  }

  return <>{children}</>;
};

export default ClientProtectedWrapper;