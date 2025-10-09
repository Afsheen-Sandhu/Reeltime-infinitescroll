"use client";

import React from "react";

const Navbar = () => {
  return (
    <nav className="bg-gray-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <span className="font-bold text-xl tracking-tight">Reel Time</span>
          </div>
          <div className="hidden md:flex space-x-4">
            <a href="#" className="hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">
              Home
            </a>
            <a href="#" className="hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">
              Movies
            </a>
            <a href="#" className="hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">
              About
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
