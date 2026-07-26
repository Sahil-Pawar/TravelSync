import { Link } from "react-router-dom";
import { Container } from "../ui";

function Footer() {
  return (
    <footer className="bg-slate-900 text-white py-16 mt-20">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h2 className="text-3xl font-bold text-blue-400">
              TravelSync
            </h2>

            <p className="mt-4 text-gray-300 leading-7">
              Plan smarter, travel together, and create unforgettable
              memories with your family.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Quick Links
            </h3>

            <ul className="space-y-3 text-gray-300">
              <li><Link to="/">Home</Link></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#destinations">Destinations</a></li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Features
            </h3>

            <ul className="space-y-3 text-gray-300">
              <li>Trip Planner</li>
              <li>Budget Tracker</li>
              <li>Journey Tracker</li>
              <li>Travel Memories</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Contact
            </h3>

            <p className="text-gray-300">
              support@travelsync.com
            </p>

            <p className="mt-2 text-gray-300">
              India
            </p>
          </div>
        </div>

        <hr className="my-10 border-slate-700" />

        <p className="text-center text-gray-400">
          © {new Date().getFullYear()} TravelSync. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}

export default Footer;