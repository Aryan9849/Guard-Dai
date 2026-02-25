import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const GuardSignup = () => {
  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [experience, setExperience] = useState("");
  const [idProof, setIdProof] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();

    if (!idProof) {
      alert("Please upload your ID proof");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append(
        "fullname",
        JSON.stringify({ firstname: firstname, lastname: lastname })
      );
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("address", address);
      formData.append("password", password);
      formData.append("experience", experience || 0);
      formData.append("idProof", idProof); // must match multer field name

      const { data } = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/guards/register`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      console.log("Guard created:", data);

      // ✅ Save guard auth data
      if (data.token) localStorage.setItem("token", data.token);
      if (data.guard?._id) localStorage.setItem("guardId", data.guard._id);
      if (data.guard) localStorage.setItem("guard", JSON.stringify(data.guard));

      // Clear form
      setFirstname("");
      setLastname("");
      setEmail("");
      setPhone("");
      setAddress("");
      setPassword("");
      setExperience("");
      setIdProof(null);

      alert("Guard registered successfully!");
      navigate("/guard/home");
    } catch (err) {
      console.error(err.response?.data || err.message);

      // Handle validation errors
      const message =
        err.response?.data?.message ||
        (err.response?.data?.errors
          ? err.response.data.errors.map((e) => e.msg).join(", ")
          : "Registration failed!");

      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center h-screen w-full overflow-y-auto">
      <img
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=3000&auto=format&fit=crop"
        alt="house"
        className="fixed inset-0 w-full h-full object-cover brightness-50"
      />
      <div className="fixed inset-0 bg-black/60"></div>

      <div className="relative z-10 flex justify-center pt-20 pb-20 px-6">
        <div className="w-full max-w-[460px] bg-gray-300 rounded-3xl shadow-2xl px-10 py-12 flex flex-col items-center">
          <div className="bg-blue-700 w-16 h-16 rounded-full flex items-center justify-center mb-2 shadow-lg">
            <img
              src="https://png.pngtree.com/png-vector/20250422/ourmid/pngtree-blue-shield-badge-clipart-illustration-png-image_16042877.png"
              alt="shield"
              className="w-12 h-12 object-contain"
            />
          </div>

          <h1 className="text-4xl font-extrabold text-blue-500 mb-2">Gard Dai</h1>
          <p className="text-black text-center mb-5 text-lg">
            Register as a Guard — Protect homes & pets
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

            <div className="flex gap-4 mb-4">
              <input
                required
                type="tel"
                placeholder="98XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                placeholder="Address (optional)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <input
              required
              type="password"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mb-4 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <div className="flex gap-4 mb-4">
              <input
                type="number"
                placeholder="Experience (years)"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                required
                onChange={(e) => setIdProof(e.target.files[0])}
                className="w-1/2 px-4 py-3 rounded-xl border border-gray-400 bg-white/20 text-black text-xs focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {idProof && (
              <p className="text-gray-700 text-xs mb-4">Selected file: {idProof.name}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 mb-6 bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:bg-blue-800 transition ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Creating..." : "Create Guard Account"}
            </button>

            <p className="text-black text-center mb-2 text-sm">
              Already have an account?{" "}
              <Link to="/guard/login" className="text-blue-600 font-semibold">
                Login
              </Link>
            </p>

            <Link
              to="/client/login"
              className="mt-2 block w-full py-3 text-center bg-gray-600 text-white font-bold rounded-xl shadow-lg hover:bg-gray-700 transition transform"
            >
              Login as Client
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GuardSignup;