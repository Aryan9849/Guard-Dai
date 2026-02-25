import React from "react";
import { Link } from "react-router-dom";

const Start = () => {
  return (
    <div className="w-screen h-screen relative">
      {/* Background Image */}
      <img
        src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=3000&auto=format&fit=crop"
        alt="Background"
        className="w-full h-full object-cover"
      />

      {/* Dark overlay for contrast */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Center Content */}
      <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-20">
        {/* Logo */}
        <h1 className="text-8xl font-bold text-white mb-4 drop-shadow-lg">
          Gard Dai
        </h1>
        <p className="text-white text-2xl mb-12 drop-shadow-md">
          Trusted home & pet guarding
        </p>

        {/* Buttons */}
        <div className="flex gap-8">
          <Link
            to="/client/login"
            className="px-12 py-5 bg-white text-black font-bold rounded-xl shadow-lg hover:shadow-2xl transition"
          >
            Continue as Client
          </Link>
          <Link
            to="/guard/login"
            className="px-12 py-5 bg-transparent border-2 border-white text-white font-bold rounded-xl shadow-lg hover:bg-white hover:text-black transition"
          >
            Continue as Guard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Start;
