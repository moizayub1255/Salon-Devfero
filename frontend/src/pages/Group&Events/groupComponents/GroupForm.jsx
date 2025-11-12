import React, { useState } from "react";

const GroupForm = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    location: "",
    numberOfPeople: "",
    eventDate: "",
    suitableTime: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Data:", formData);
    alert("Form Submitted!");
  };

  return (
    <div className="max-w-7xl mx-auto flex flex-col items-center px-4 py-10">
      <h2 className="text-3xl font-semibold text-center text-gray-700 mb-2">
        Group Booking Form
      </h2>
      <p className="text-gray-500 text-center mb-8">
        Fill out the form below and we’ll get back to you soon.
      </p>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full"
      >
        {/* Full Name */}
        <input
          type="text"
          name="fullName"
          placeholder="Full Name"
          value={formData.fullName}
          onChange={handleChange}
          className="col-span-1 md:col-span-2 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Phone */}
        <input
          type="text"
          name="phone"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={handleChange}
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Email */}
        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Location */}
        <input
          type="text"
          name="location"
          placeholder="Location"
          value={formData.location}
          onChange={handleChange}
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Number of People */}
        <input
          type="number"
          name="numberOfPeople"
          placeholder="Number of People"
          value={formData.numberOfPeople}
          onChange={handleChange}
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Event Date */}
        <input
          type="date"
          name="eventDate"
          value={formData.eventDate}
          onChange={handleChange}
          placeholder="Select Event Date"
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Suitable Time */}
        <input
          type="time"
          name="suitableTime"
          value={formData.suitableTime}
          onChange={handleChange}
          placeholder="Select Time"
          className="border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        />

        {/* Message */}
        <textarea
          name="message"
          placeholder="Let us know any special requests..."
          value={formData.message}
          onChange={handleChange}
          rows="4"
          className="col-span-1 md:col-span-2 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-[#C59D5F] outline-none w-full"
        ></textarea>

        {/* Submit Button */}
        <button
          type="submit"
          className="col-span-1 md:col-span-2 bg-[#C59D5F] text-white py-3 rounded-lg hover:bg-[#b0894e] transition-all duration-300"
        >
          Send Message
        </button>
      </form>
    </div>
  );
};

export default GroupForm;