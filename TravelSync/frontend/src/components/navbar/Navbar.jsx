import { Link } from "react-router-dom";
import { Button } from "../ui";

function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md shadow-sm">
      <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="text-3xl font-bold text-blue-600"
        >
          TravelSync
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center gap-8 font-medium">
          <li>
            <Link to="/" className="hover:text-blue-600 transition">
              Home
            </Link>
          </li>

          <li>
            <a href="#features" className="hover:text-blue-600 transition">
              Features
            </a>
          </li>

          <li>
            <a href="#destinations" className="hover:text-blue-600 transition">
              Destinations
            </a>
          </li>

          <li>
            <a href="#about" className="hover:text-blue-600 transition">
              About
            </a>
          </li>
        </ul>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Button variant="secondary">
            Login
          </Button>

          <Button>
            Sign Up
          </Button>
        </div>

      </nav>
    </header>
  );
}

export default Navbar;