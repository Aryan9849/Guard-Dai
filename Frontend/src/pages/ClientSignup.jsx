import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ClientDataContext } from "../context/ClientContext";

// Import your socket functions
import { connectClientSocket } from "../socket/clientSocket";

const ClientSignup = () => {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");

  const { setClient } = useContext(ClientDataContext);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();

    const newClient = {
      fullname: { firstname, lastname },
      email,
      phone,
      password,
      address,
    };

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/clients/register`,
        newClient
      );

      if (response.status === 201) {
        const { token, client } = response.data;

        // Store token & clientId
        localStorage.setItem("token", token);
        localStorage.setItem("clientId", client._id);
        console.log("🟢 Token & Client ID stored:", { token, clientId: client._id });

        // Update context
        setClient(client);

        // -------------------------------
        // 🔹 SOCKET DEBUG START
        // -------------------------------
        connectClientSocket({ clientId: client._id });
        // -------------------------------
        // 🔹 SOCKET DEBUG END
        // -------------------------------

        // Redirect to client home
        navigate("/client/home");

        // Reset form
        setFirstname("");
        setLastname("");
        setEmail("");
        setPhone("");
        setAddress("");
        setPassword("");
      }
    } catch (error) {
      console.error("❌ Signup error:", error);
      alert(error.response?.data?.message || "Signup failed. Try again.");
    }
  };

  return (
    <div className="relative flex items-center justify-center h-screen w-full overflow-y-auto">
      {/* Background */}
      <img
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=3000&auto=format&fit=crop"
        alt="house"
        className="fixed inset-0 w-full h-full object-cover brightness-50"
      />
      <div className="fixed inset-0 bg-black/60"></div>

      {/* Card */}
      <div className="relative z-10 flex justify-center pt-20 pb-20 px-6 w-full">
        <div className="w-full max-w-[460px] bg-gray-300 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center">
          {/* Shield */}
          <div className="bg-blue-700 w-16 h-16 rounded-full flex items-center justify-center mb-2 shadow-lg">
            <img
              src="https://png.pngtree.com/png-vector/20250422/ourmid/pngtree-blue-shield-badge-clipart-illustration-png-image_16042877.png"
              alt="shield"
              className="w-12 h-12 object-contain"
            />
          </div>

          {/* Header */}
          <h1 className="text-5xl font-extrabold text-black mb-2">Gard Dai</h1>
          <p className="text-black text-center mb-10 text-lg">
            Create your secure client account
          </p>

          <form className="w-full" onSubmit={submitHandler}>
            <div className="flex gap-4 mb-4">
              <input
                required
                placeholder="First name"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                placeholder="Last name"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <input
              required
              type="email"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mb-4 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              required
              type="tel"
              placeholder="98XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full mb-4 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              placeholder="Address (optional)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full mb-4 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              required
              type="password"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mb-5 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <button
              type="submit"
              className="w-full py-4 mb-6 bg-black text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 transition"
            >
              Create Client Account
            </button>

            <p className="text-black text-center">
              Already have an account?{" "}
              <Link to="/client/login" className="text-blue-600 font-semibold">
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ClientSignup;
