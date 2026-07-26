import { FaPlaneDeparture } from "react-icons/fa";

function Navbar() {
  return (
    <nav className="w-full bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <div className="flex items-center gap-2">
          <FaPlaneDeparture className="text-blue-600 text-3xl" />
          <h1 className="text-2xl font-bold text-blue-600">
            TravelSync
          </h1>
        </div>

        {/* Navigation */}
        <ul className="hidden md:flex items-center gap-8 text-gray-700 font-medium">
          <li className="hover:text-blue-600 cursor-pointer">Home</li>
          <li className="hover:text-blue-600 cursor-pointer">Features</li>
          <li className="hover:text-blue-600 cursor-pointer">Trips</li>
          <li className="hover:text-blue-600 cursor-pointer">About</li>
          <li className="hover:text-blue-600 cursor-pointer">Contact</li>
        </ul>

        {/* Buttons */}
        <div className="flex gap-3">
          <button className="px-5 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50">
            Login
          </button>

          <button className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
            Sign Up
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;