import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerSections = [
    {
      title: "SHOP",
      links: [
        { name: "Hair Care", path: "/shop/hair-care" },
        { name: "Skin Care", path: "/shop/skin-care" },
        { name: "Styling Tools", path: "/shop/styling-tools" },
        { name: "Accessories", path: "/shop/accessories" },
        { name: "Gift Cards", path: "/shop/gift-cards" },
      ],
    },
    {
      title: "SERVICES",
      links: [
        { name: "Hair Styling", path: "/services/hair-styling" },
        { name: "Hair Treatments", path: "/services/hair-treatments" },
        { name: "Skin Care", path: "/services/skin-care" },
        { name: "Bridal Packages", path: "/services/bridal" },
        { name: "Book Appointment", path: "/booking" },
      ],
    },
    {
      title: "SALONS",
      links: [
        { name: "Find a Salon", path: "/find-salon" },
        { name: "Global Locations", path: "/locations" },
        { name: "Salon Services", path: "/salon-services" },
        { name: "Virtual Consultation", path: "/virtual-consultation" },
        { name: "Group Bookings", path: "/group-bookings" },
      ],
    },
    {
      title: "SUPPORT",
      links: [
        { name: "Contact Us", path: "/contact" },
        { name: "FAQ", path: "/faq" },
        { name: "Shipping Info", path: "/shipping" },
        { name: "Returns & Exchanges", path: "/returns" },
        { name: "Privacy Policy", path: "/privacy" },
      ],
    },
  ];

  const socialLinks = [
    {
      name: "Instagram",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      ),
      path: "#",
    },
    {
      name: "Facebook",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
      path: "#",
    },
    {
      name: "Twitter",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
        </svg>
      ),
      path: "#",
    },
    {
      name: "Pinterest",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.042-3.441.219-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.017 12.014 0 12.017 0z" />
        </svg>
      ),
      path: "#",
    },
  ];

  return (
    <footer className="bg-[#3D3D3D] text-white">
      
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <div className="lg:col-span-2 md:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <h2 className="text-3xl font-bold text-white">TOWNHOUSE</h2>
            </Link>
            <p className="text-gray-300 mb-6 max-w-md leading-relaxed">
              Experience luxury hair care and styling at our global salons. With
              40+ locations worldwide, we bring professional beauty services and
              premium products to help you look and feel your best.
            </p>

            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-3 text-[#C59D5F]">
                Stay Updated
              </h3>
              <div className="flex flex-col sm:flex-row gap-2 max-w-md">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-full bg-white bg-opacity-10 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:border-[#C59D5F] transition-colors"
                />
                <button className="bg-[#C59D5F] text-white px-6 py-2 rounded-full font-semibold hover:bg-amber-600 transition-colors whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </div>

            {/* Social Links */}
            {/* <div>
              <h3 className="text-lg font-semibold mb-3 text-[#C59D5F]">
                Follow Us
              </h3>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.path}
                    className="w-10 h-10 bg-white bg-opacity-10 rounded-full flex items-center justify-center hover:bg-[#C59D5F] hover:bg-opacity-100 transition-all duration-300 transform hover:scale-110"
                    aria-label={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div> */}
          </div>

          {footerSections.slice(0, 2).map((section, index) => (
            <div key={index}>
              <h3 className="text-lg font-semibold mb-4 text-[#C59D5F] border-b border-gray-600 pb-2">
                {section.title}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      to={link.path}
                      className="text-gray-300 hover:text-white transition-colors duration-200 hover:pl-2 transform hover:translate-x-1 block py-1"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:hidden mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           
            <div>
              <h3 className="text-lg font-semibold mb-4 text-[#C59D5F] border-b border-gray-600 pb-2">
                SUPPORT
              </h3>
              <ul className="space-y-2">
                {footerSections[3].links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      to={link.path}
                      className="text-gray-300 hover:text-white transition-colors duration-200 hover:pl-2 transform hover:translate-x-1 block py-1"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden md:block"></div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-600">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            
            <div className="text-gray-400 text-sm">
              © {currentYear} TOWNHOUSE. All rights reserved.
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
              <Link
                to="/privacy"
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link
                to="/cookies"
                className="hover:text-white transition-colors"
              >
                Cookie Policy
              </Link>
              <Link
                to="/accessibility"
                className="hover:text-white transition-colors"
              >
                Accessibility
              </Link>
            </div>

            {/* Payment Methods */}
            {/* <div className="flex items-center space-x-3">
              <span className="text-gray-400 text-sm mr-2 hidden sm:inline">
                We accept:
              </span>
              <div className="flex space-x-2">
                <div className="w-8 h-5 bg-gray-400 rounded-sm opacity-70"></div>
                <div className="w-8 h-5 bg-gray-400 rounded-sm opacity-70"></div>
                <div className="w-8 h-5 bg-gray-400 rounded-sm opacity-70"></div>
                <div className="w-8 h-5 bg-gray-400 rounded-sm opacity-70"></div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="absolute -top-1 left-1/4 w-2 h-2 bg-[#C59D5F] rounded-full opacity-60"></div>
        <div className="absolute -top-1 right-1/3 w-1 h-1 bg-[#C59D5F] rounded-full opacity-40"></div>
      </div>
    </footer>
  );
};

export default Footer;
