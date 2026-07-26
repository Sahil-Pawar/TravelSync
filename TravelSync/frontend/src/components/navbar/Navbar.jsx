import { FaPlaneDeparture } from "react-icons/fa";

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 shadow-md bg-white">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <FaPlaneDeparture className="text-blue-600 text-2xl" />
        <h1 className="text-2xl font-bold text-blue-600">
          TravelSync
        </h1>
      </div>

      {/* Navigation */}
      <ul className="hidden md:flex gap-8 font-medium">
        <li className="cursor-pointer hover:text-blue-600">Home</li>
        <li className="cursor-pointer hover:text-blue-600">Features</li>
        <li className="cursor-pointer hover:text-blue-600">Destinations</li>
        <li className="cursor-pointer hover:text-blue-600">About</li>
        <li className="cursor-pointer hover:text-blue-600">Contact</li>
      </ul>

      {/* Button */}
      <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700">
        Login
      </button>
    </nav>
  );
}

export default Navbar;