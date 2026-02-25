import React from "react";
import { Link, useLocation } from "react-router-dom";
import { RiHomeLine, RiTaskLine, RiUserLine, RiSettings3Line } from "react-icons/ri";

const Sidebar = () => {
  const location = useLocation();
  const menu = [
    { name: "Dashboard", icon: <RiHomeLine />, path: "/guard/home" },
    { name: "Tasks", icon: <RiTaskLine />, path: "/guard/guardTasks" },
    { name: "Profile", icon: <RiUserLine />, path: "/guard/guardProfile" },
    { name: "Settings", icon: <RiSettings3Line />, path: "/guard/guardSettings" },
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white flex flex-col justify-between shadow-xl">
      <div>
        <div className="text-center font-bold text-2xl py-6 border-b border-gray-700">
          GuardHome
        </div>
        <nav className="mt-6">
          {menu.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-6 py-3 my-2 rounded-lg hover:bg-gray-700 transition-colors ${
                location.pathname === item.path ? "bg-gray-700" : ""
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="p-6 text-center text-gray-400 text-sm">
        © 2026 GuardHome
      </div>
    </div>
  );
};

export default Sidebar;
