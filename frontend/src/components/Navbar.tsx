import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="border-b border-white/10 bg-black/40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        {/* Brand */}
        <div>
          <h1 className="text-3xl font-bold text-[#FF4500]">
            Vaultic
          </h1>

          <p className="text-gray-400 text-sm">
            Welcome, {user?.name || "User"}
          </p>
        </div>

        {/* User + Logout */}
        <div className="flex items-center gap-4">

          <div className="text-sm text-gray-400 hidden md:block">
            {user?.email}
          </div>

          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 transition px-4 py-2 rounded-lg text-white"
          >
            Logout
          </button>

        </div>

      </div>
    </div>
  );
}