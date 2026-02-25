// src/components/ProfileCard.jsx
import React from "react";

const ProfileCard = ({ guard }) => {
  if (!guard) return null;

  const fullName =
    guard.fullname?.firstname && guard.fullname?.lastname
      ? `${guard.fullname.firstname} ${guard.fullname.lastname}`
      : "Guard";

  const rating = guard.rating?.average ? `${guard.rating.average} / 5` : "N/A";

  // 🔹 Force profile image to always use default
  const profileImage = "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png";

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg w-full max-w-sm">
      <div className="flex items-center gap-4">
        <img
          src={profileImage}
          alt={fullName}
          className="w-16 h-16 rounded-full border-2 border-blue-500 object-cover"
        />
        <div>
          <h3 className="text-xl font-bold">{fullName}</h3>
          <p className="text-gray-500 text-sm">{guard.email}</p>
        </div>
      </div>
      <div className="mt-4 space-y-1">
        <p>
          <span className="font-semibold">Phone:</span> {guard.phone}
        </p>
        <p>
          <span className="font-semibold">Experience:</span> {guard.experience} years
        </p>
        <p>
          <span className="font-semibold">Status:</span> {guard.status === "inactive" ? "Inactive" : "Active"}
        </p>
      </div>
    </div>
  );
};

export default ProfileCard;