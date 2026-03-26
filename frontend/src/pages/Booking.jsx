import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "../components/Toast";
import { useSettings } from "../context/SettingsContext";
import {
  isWithinBusinessHours,
  isValidBookingDate,
  formatDayName,
  formatBusinessHours,
  getDayOfWeek,
  isInCustomClosure,
  getClosureReason,
} from "../utils/businessHoursUtils";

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
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Make a Booking</h2>
        <form
          onSubmit={handleSubmit}
          className="space-y-4 bg-white p-6 rounded shadow"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Service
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
                className="mt-1 block w-full border rounded p-2"
              >
                <option value="">Select service</option>
                {services.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.name} — ${s.price}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Staff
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
                className="mt-1 block w-full border rounded p-2"
              >
                <option value="">Select staff</option>
                {(() => {
                  // Find selected service object so we can match by key or _id
                  const selectedService = services.find(
                    (sv) =>
                      sv.key === form.serviceId || sv._id === form.serviceId,
                  );
                  const matchValues = new Set();
                  if (form.serviceId) matchValues.add(String(form.serviceId));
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
                      // match if any of the service identifiers line up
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                min={new Date().toISOString().split("T")[0]}
                className="mt-1 block w-full border rounded p-2"
              />
            </div>
            <div className="md:col-span-2 flex items-end gap-2">
              <button
                type="button"
                onClick={handleCheck}
                className="bg-[#C59D5F] text-white px-4 py-2 rounded"
              >
                Check Availability
              </button>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700">
                  Time slot
                </label>
                <select
                  value={form.timeSlot}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, timeSlot: e.target.value }))
                  }
                  className="mt-1 block w-full border rounded p-2"
                >
                  <option value="">Select a slot</option>
                  {availableSlots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {!form.serviceId && (
                  <div className="text-xs text-gray-500 mt-1">
                    {/* Select a service to load slots by its duration. */}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="col-span-1 md:col-span-3 border rounded p-2"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
              className="border rounded p-2"
            />
            <input
              placeholder="Phone"
              value={form.phone}
              onChange={(e) =>
                setForm((f) => ({ ...f, phone: e.target.value }))
              }
              className="border rounded p-2"
            />
          </div>

          <textarea
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            className="w-full border rounded p-2"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-gray-800 text-white px-6 py-2 rounded"
            >
              Complete Booking
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Booking;
