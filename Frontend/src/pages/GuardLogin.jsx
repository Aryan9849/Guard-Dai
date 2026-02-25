import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { GuardDataContext } from "../context/GuardContext";

const GuardLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { handleLogin } = useContext(GuardDataContext);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/guards/login`,
        { email, password }
      );

      console.log("Login successful:", data);

      // ✅ Save in context (sessionStorage)
      handleLogin(data.token, data.guard);

      // ✅ Save guard profile in localStorage for Navbar
      const guardProfile = {
        ...data.guard,
        profileImage: data.guard.documents?.idProof || "", // or any field for image
      };
      localStorage.setItem("guardProfile", JSON.stringify(guardProfile));

      alert("Login successful!");
      navigate("/guard/home");
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Login failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-screen h-screen relative bg-blue-900 flex justify-center items-center">
      <img
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=3000&auto=format&fit=crop"
        alt="house-background"
        className="absolute inset-0 w-full h-full object-cover brightness-50"
      />
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="relative z-10 w-[450px] bg-gray-300 backdrop-blur-2xl border border-gray-300/40 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center">
        <div className="bg-blue-700 w-16 h-16 rounded-full flex justify-center items-center mb-6 shadow-lg">
          <img
            src="https://png.pngtree.com/png-vector/20250422/ourmid/pngtree-blue-shield-badge-clipart-illustration-png-image_16042877.png"
            alt="shield"
            className="w-12 h-13 object-contain"
          />
        </div>

        <h1 className="text-5xl font-extrabold text-blue-500 mb-2 drop-shadow-lg">
          Gard Dai
        </h1>
        <p className="text-black mb-10 text-center text-lg drop-shadow-md">
          Guard login — Protect homes & pets
        </p>

        <form className="w-full" onSubmit={submitHandler}>
          <label className="text-black text-lg font-semibold mb-2 block">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@example.com"
            className="w-full mb-6 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black placeholder-gray-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <label className="text-black font-semibold mb-2 block">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="password"
            className="w-full mb-8 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black placeholder-gray-400 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 mb-6 bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 hover:scale-105 transition transform ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Logging in..." : "Login as Guard"}
          </button>

          <p className="text-black text-center mb-4">
            New here?{" "}
            <Link to="/guard/signup" className="text-blue-500 font-semibold">
              Create account
            </Link>
          </p>
        </form>

        <Link
          to="/client/login"
          className="mt-4 w-full py-4 bg-gray-600 text-white font-bold rounded-xl shadow-lg hover:bg-gray-600 hover:scale-105 transition transform text-center"
        >
          Login as Client
        </Link>
      </div>
    </div>
  );
};

export default GuardLogin;