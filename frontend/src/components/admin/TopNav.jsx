import React, { useState, useRef, useEffect } from "react";
import Avatar from "../Avatar";

const TopNav = ({
  adminUser,
  onLogout,
  onSearch,
  leaveRequests = [],
  onViewAllLeave,
  onApproveLeave,
  onRejectLeave,
  onRequestRejectWithReason,
}) => {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const ref = useRef();
  const profileRef = useRef();

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const pending = (leaveRequests || []).filter((r) => r.status === "Pending");

  return (
    <header className="w-full flex items-center justify-between py-4 px-0 bg-transparent">
      <div className="flex items-center gap-4">
        <h1 className="text-4xl font-bold text-gray-800">Dashboard</h1>
      </div>

      <div className="flex items-center gap-5">
        {/* Notification Bell */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              ></path>
            </svg>
            {pending.length > 0 && (
              <span
                className="absolute top-1 right-1 w-2 h-2"
                style={{ background: "#732E9B", borderRadius: "9999px" }}
              ></span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 z-50">
              <div className="p-3 border-b border-gray-100 flex items-center justify-between">
                <div className="text-sm font-semibold">Leave Requests</div>
                <button
                  onClick={() => {
                    setOpen(false);
                    if (onViewAllLeave) onViewAllLeave();
                  }}
                  className="text-xs"
                  style={{ color: "#732E9B", textDecoration: "underline" }}
                >
                  View All
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {leaveRequests && leaveRequests.length > 0 ? (
                  leaveRequests.map((r) => (
                    <div
                      key={r._id || r.id}
                      className="p-3 flex items-start gap-3 border-b last:border-b-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-800 truncate">
                          {r.staffName || r.name || "Staff"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {r.leaveDate
                            ? new Date(r.leaveDate).toLocaleDateString()
                            : r.requestedAt
                            ? new Date(r.requestedAt).toLocaleDateString()
                            : "—"}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 truncate">
                          {(r.reason || "").slice(0, 80)}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        {r.status === "Pending" ? (
                          <>
                            <button
                              onClick={() =>
                                onApproveLeave && onApproveLeave(r._id || r.id)
                              }
                              className="px-3 py-1 text-xs bg-green-500 text-white rounded-md"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                if (onRequestRejectWithReason) {
                                  onRequestRejectWithReason(r._id || r.id);
                                } else if (onRejectLeave) {
                                  onRejectLeave(r._id || r.id, "");
                                }
                              }}
                              className="px-3 py-1 text-xs"
                              style={{
                                background: "#732E9B",
                                color: "#fff",
                                borderRadius: "0.375rem",
                              }}
                            >
                              Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-gray-500">
                            {r.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-sm text-gray-500">
                    No leave requests
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Section with dropdown */}
        <div
          className="relative flex items-center gap-3 pl-3 border-l border-gray-200"
          ref={profileRef}
        >
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-3 focus:outline-none"
          >
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-800">
                {adminUser?.name || "Admin"}
              </div>
              <div className="text-xs text-gray-500">Administrator</div>
            </div>
            <Avatar user={adminUser} size="md" />
            <svg
              className={`w-4 h-4 text-gray-600 transition-transform ${
                profileOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 10.939l3.71-3.71a.75.75 0 111.06 1.061l-4.24 4.24a.75.75 0 01-1.06 0l-4.24-4.24a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
              <button
                onClick={() => onLogout && onLogout()}
                className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
