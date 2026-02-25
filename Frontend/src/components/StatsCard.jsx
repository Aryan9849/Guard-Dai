import React from "react";

const StatsCard = ({ title, value, icon, bgColor }) => {
  return (
    <div className={`flex justify-between items-center p-6 rounded-2xl shadow-lg ${bgColor}`}>
      <div>
        <p className="text-sm text-gray-200">{title}</p>
        <p className="text-2xl font-bold text-white mt-2">{value}</p>
      </div>
      <div className="text-4xl text-white">{icon}</div>
    </div>
  );
};

export default StatsCard;
