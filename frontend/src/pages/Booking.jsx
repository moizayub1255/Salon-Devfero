import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { useSettings } from "../context/SettingsContext";
import { FRONTEND_COLORS } from "../config/frontendColors";
import {
  isWithinBusinessHours,
  isValidBookingDate,
  formatDayName,
  formatBusinessHours,
  getDayOfWeek,
  isInCustomClosure,
  getClosureReason,
} from "../utils/businessHoursUtils";

const ACCENT = FRONTEND_COLORS.PRIMARY_ACCENT;
const ACCENT_DARK = FRONTEND_COLORS.PRIMARY_ACCENT_DARK;

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4001/api";

const Booking = () => {
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({
    serviceId: "",
    staffId: "",
    date: "",
    timeSlot: "",
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/services`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          // Normalize response
          const svcData = res.data.services;
          const staffData = res.data.staff;
          const normalizedServices = Array.isArray(svcData)
            ? svcData.map((s) => ({
                key: s.key,
                name: s.name || s.key,
                duration: s.duration,
                price: s.price,
              }))
            : Object.keys(svcData || {}).map((k) => ({
                key: k,
                name: svcData[k].name || k,
                duration: svcData[k].duration,
                price: svcData[k].price,
              }));

          const normalizedStaff = Array.isArray(staffData)
            ? staffData.map((s) => ({
                staffId: s.staffId || s._id,
                name: s.name,
                services: s.services || [],
              }))
            : Object.keys(staffData || {}).map((k) => ({
                staffId: k,
                name: staffData[k].name,
                services: staffData[k].services,
              }));

          setServices(normalizedServices);
          setStaff(normalizedStaff);
        }
      })
      .catch((err) => {
        console.error(err);
        toast.push("Failed to load services", "error");
      });
  }, []);

  useEffect(() => {
    // If user is logged in, try to prefill contact and set userId
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const u = JSON.parse(stored);
        setForm((f) => ({
          ...f,
          name: u.name || "",
          email: u.email || "",
          phone: u.phone || "",
        }));
      } catch {}
    }
  }, []);

  const handleCheck = async () => {
    if (!form.staffId || !form.date)
      return toast.push("Please pick staff and date first", "error");

    // Check if date is in custom closure
    if (settings && settings.customClosures) {
      if (isInCustomClosure(form.date, settings.customClosures)) {
        const reason = getClosureReason(form.date, settings.customClosures);
        return toast.push(
          `The salon is closed on the selected date${
            reason ? ` (${reason})` : ""
          }. Please select another day.`,
          "error",
        );
      }
    }

    // Validate business hours - check if the selected date is within business hours
    if (settings && settings.businessHours) {
      const dayOfWeek = getDayOfWeek(form.date);
      const dayHours = settings.businessHours[dayOfWeek];

      if (!dayHours || !dayHours.isOpen) {
        return toast.push(
          `The salon is closed on ${formatDayName(
            dayOfWeek,
          )}. Please select another day.`,
          "error",
        );
      }
    }

    const url = new URL(`${API_BASE}/availability`);
    url.searchParams.set("staffId", form.staffId);
    url.searchParams.set("date", form.date);
    if (form.serviceId) url.searchParams.set("serviceId", form.serviceId);
    const res = await fetch(url.toString());
    const payload = await res.json();
    if (payload.success) {
      // Filter available slots based on business hours
      let slots = payload.data.availableSlots || [];
      if (settings && settings.businessHours && form.date) {
        slots = slots.filter((slot) => {
          // Extract start time from slot range (e.g., "09:00-10:00" -> "09:00")
          const startTime = slot.split("-")[0];
          const { isWithinHours } = isWithinBusinessHours(
            settings.businessHours,
            form.date,
            startTime,
          );
          return isWithinHours;
        });

        if (slots.length === 0) {
          toast.push(
            "No available slots within business hours. Please select another date.",
            "error",
          );
          return;
        }
      }
      setAvailableSlots(slots);
    } else
      toast.push(payload.message || "Failed to fetch availability", "error");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.serviceId || !form.staffId || !form.date || !form.timeSlot) {
      return toast.push("Please complete the booking form", "error");
    }

    // Check if date is in custom closure
    if (settings && settings.customClosures) {
      if (isInCustomClosure(form.date, settings.customClosures)) {
        const reason = getClosureReason(form.date, settings.customClosures);
        return toast.push(
          `The salon is closed on the selected date${
            reason ? ` (${reason})` : ""
          }. Please choose another date.`,
          "error",
        );
      }
    }

    // Validate business hours before submitting
    if (settings && settings.businessHours) {
      const { isOpen, isWithinHours } = isWithinBusinessHours(
        settings.businessHours,
        form.date,
        form.timeSlot,
      );

      if (!isOpen) {
        return toast.push(
          "The salon is closed on the selected date. Please choose another date.",
          "error",
        );
      }

      if (!isWithinHours) {
        const dayOfWeek = getDayOfWeek(form.date);
        const dayHours = settings.businessHours[dayOfWeek];
        return toast.push(
          `The selected time is outside business hours (${formatBusinessHours(
            dayHours,
          )}). Please choose a different time.`,
          "error",
        );
      }
    }

    const user = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user"))
      : null;

    const payload = {
      userId: user?.id || undefined,
      staffId: form.staffId,
      serviceId: form.serviceId,
      date: form.date,
      timeSlot: form.timeSlot,
      notes: form.notes,
      ...(user
        ? {
            name: user?.name || user?.email || undefined,
          }
        : {
            guest: true,
            name: form.name,
            email: form.email,
            phone: form.phone,
          }),
    };

    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        toast.push("Booking created successfully", "success");
        // notify dashboard to reload bookings immediately
        try {
          window.dispatchEvent(new Event("bookingCreated"));
        } catch (e) {}
        if (user) {
          navigate("/user-dashboard");
        } else {
          // keep on page and show booking id
          setForm({
            serviceId: "",
            staffId: "",
            date: "",
            timeSlot: "",
            name: "",
            email: "",
            phone: "",
            notes: "",
          });
        }
      } else {
        toast.push(data.message || "Failed to create booking", "error");
      }
    } catch (err) {
      console.error(err);
      toast.push("Failed to create booking", "error");
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header Section */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-3">
              Book Your Appointment
            </h1>
            <p className="text-gray-600 text-lg">
              Reserve your spot with our expert stylists
            </p>
          </div>

          {/* Main Form Card */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform transition-all duration-300 hover:shadow-3xl"
          >
            <div className="p-10 space-y-8">
              {/* Service & Staff Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    Select Service
                  </label>
                  <select
                    value={form.serviceId}
                    onChange={(e) => {
                      setForm((f) => ({
                        ...f,
                        serviceId: e.target.value,
                        timeSlot: "",
                      }));
                    }}
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg transition-all duration-200 appearance-none cursor-pointer hover:border-gray-400 shadow-sm hover:shadow-md"
                    style={{
                      outline: "none",
                      borderColor: "#d1d5db",
                    }}
                    onFocus={(e) => {
                      e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                      e.target.style.borderColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT;
                    }}
                    onBlur={(e) => {
                      e.target.style.boxShadow = "none";
                      e.target.style.borderColor = "#d1d5db";
                    }}
                  >
                    <option value="">Choose a service</option>
                    {services.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name} • ${s.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    Select Stylist
                  </label>
                  <select
                    value={form.staffId}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        staffId: e.target.value,
                        timeSlot: "",
                      }))
                    }
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg transition-all duration-200 appearance-none cursor-pointer hover:border-gray-400 shadow-sm hover:shadow-md"
                    style={{
                      outline: "none",
                      borderColor: "#d1d5db",
                    }}
                    onFocus={(e) => {
                      e.target.style.boxShadow = `0 0 0 3px ${FRONTEND_COLORS.PRIMARY_ACCENT}40`;
                      e.target.style.borderColor =
                        FRONTEND_COLORS.PRIMARY_ACCENT;
                    }}
                    onBlur={(e) => {
                      e.target.style.boxShadow = "none";
                      e.target.style.borderColor = "#d1d5db";
                    }}
                  >
                    <option value="">Choose a stylist</option>
                    {(() => {
                      const selectedService = services.find(
                        (sv) =>
                          sv.key === form.serviceId ||
                          sv._id === form.serviceId,
                      );
                      const matchValues = new Set();
                      if (form.serviceId)
                        matchValues.add(String(form.serviceId));
                      if (selectedService) {
                        if (selectedService.key)
                          matchValues.add(String(selectedService.key));
                        if (selectedService._id)
                          matchValues.add(String(selectedService._id));
                      }

                      return staff
                        .filter((s) => {
                          if (!form.serviceId) return true;
                          const svcList = Array.isArray(s.services)
                            ? s.services.map(String)
                            : [];
                          return svcList.some((svc) => matchValues.has(svc));
                        })
                        .map((s) => (
                          <option key={s.staffId} value={s.staffId}>
                            {s.name}
                          </option>
                        ));
                    })()}
                  </select>
                </div>
              </div>

              {/* Date & Time Section */}
              <div className="space-y-6 pt-4">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-3">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date: e.target.value }))
                    }
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-bold text-gray-900">
                      Select Time Slot
                    </label>
                    <button
                      type="button"
                      onClick={handleCheck}
                      className="inline-flex items-center px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 shadow-md hover:shadow-lg"
                      style={{
                        backgroundColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                        focusRingColor: FRONTEND_COLORS.PRIMARY_ACCENT,
                      }}
                      onMouseEnter={(e) =>
                        (e.target.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT_DARK)
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.backgroundColor =
                          FRONTEND_COLORS.PRIMARY_ACCENT)
                      }
                    >
                      Check Availability
                    </button>
                  </div>
                  <select
                    value={form.timeSlot}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, timeSlot: e.target.value }))
                    }
                    className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 appearance-none cursor-pointer hover:border-gray-400 shadow-sm hover:shadow-md"
                  >
                    <option value="">Choose a time slot</option>
                    {availableSlots.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t-2 border-gray-200 pt-8">
                <h3 className="text-base font-bold text-gray-900 mb-6">
                  Your Information
                </h3>

                {/* Contact Fields */}
                <div className="space-y-5">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={form.email}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, email: e.target.value }))
                      }
                      className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                    />
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, phone: e.target.value }))
                      }
                      className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 shadow-sm hover:shadow-md"
                    />
                  </div>

                  <textarea
                    placeholder="Special requests (optional)"
                    value={form.notes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    rows="4"
                    className="w-full px-4 py-3 text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C59D5F] focus:border-transparent transition-all duration-200 resize-none shadow-sm hover:shadow-md"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-10 py-8 flex justify-end border-t-2 border-gray-200">
              <button
                type="submit"
                className="inline-flex items-center px-10 py-3 text-base font-bold text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                Book Appointment
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Booking;
