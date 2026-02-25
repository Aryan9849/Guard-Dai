import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ClientDataContext } from "../context/ClientContext";

// Import socket helper
import { connectClientSocket } from "../socket/clientSocket";

const ClientLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { saveClientSession } = useContext(ClientDataContext); // ✅ use saveClientSession
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      const loginData = { email, password };

      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/clients/login`,
        loginData
      );

      if (response.status === 200) {
        const { token, client } = response.data;

        // ✅ Save client + token in sessionStorage using context helper
        saveClientSession(client, token);
        console.log("🟢 Client session saved (tab-isolated)", { client, token });

        // -------------------------------
        // 🔹 SOCKET CONNECTION
        // -------------------------------
        connectClientSocket({ clientId: client._id });

        // ✅ Redirect to client home
        navigate("/client/home");
      }
    } catch (error) {
      console.error("❌ Login failed:", error);
      alert(error.response?.data?.message || "Login failed. Try again.");
    }

    // Optional: clear form fields
    setEmail("");
    setPassword("");
  };

  return (
    <div className="w-screen h-screen relative bg-blue-900 flex justify-center items-center">
      {/* Background */}
      <img
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=3000&auto=format&fit=crop"
        alt="house-background"
        className="absolute inset-0 w-full h-full object-cover brightness-50"
      />
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Login Card */}
      <div className="relative z-10 w-[450px] bg-gray-300 backdrop-blur-2xl border border-gray-300/40 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center">
        {/* Shield */}
        <div className="bg-blue-700 w-16 h-16 rounded-full flex justify-center items-center mb-6 shadow-lg">
          <img
            src="https://png.pngtree.com/png-vector/20250422/ourmid/pngtree-blue-shield-badge-clipart-illustration-png-image_16042877.png"
            alt="shield"
            className="w-12 h-13 object-contain"
          />
        </div>

        {/* Header */}
        <h1 className="text-5xl font-extrabold text-blue-500 mb-2 drop-shadow-lg">Gard Dai</h1>
        <p className="text-black mb-10 text-center text-lg drop-shadow-md">
          Protecting your home & pets, stress-free
        </p>

        <form className="w-full" onSubmit={submitHandler}>
          {/* Email */}
          <label className="text-black text-lg font-semibold mb-2 block">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            className="w-full mb-6 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black placeholder-gray-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          {/* Password */}
          <label className="text-black font-semibold mb-2 block">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
            className="w-full mb-8 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black placeholder-gray-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          {/* Login Button */}
          <button
            type="submit"
            className="w-full py-4 mb-6 bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 hover:scale-105 transition transform"
          >
            Login as Client
          </button>

          {/* Signup Link */}
          <p className="text-black text-center mb-4">
            New here?{" "}
            <Link to="/client/signup" className="text-blue-500 font-semibold">
              Create account
            </Link>
          </p>
        </form>

        {/* Switch to Guard */}
        <Link
          to="/guard/login"
          className="mt-4 w-full py-4 bg-gray-600 text-white font-bold rounded-xl shadow-lg hover:bg-gray-700 hover:scale-105 transition transform text-center"
        >
          Login as Guard
        </Link>
      </div>
    </div>
  );
};

export default ClientLogin;