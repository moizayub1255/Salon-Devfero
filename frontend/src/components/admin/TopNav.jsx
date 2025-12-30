import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import Avatar from "../Avatar";
import { useToast } from "../Toast";

const TopNav = ({
  title = "Dashboard",
  adminUser,
  onLogout,
  onSearch,
  leaveRequests = undefined,
  onViewAllLeave,
  onApproveLeave,
  onRejectLeave,
  onRequestRejectWithReason,
}) => {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const toast = useToast();
  const ref = useRef();
  const profileRef = useRef();
  const bellMenuRef = useRef();
  const profileMenuRef = useRef();
  const [menuPos, setMenuPos] = useState(null);
  const [profilePos, setProfilePos] = useState(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (
        ref.current &&
        !ref.current.contains(e.target) &&
        !(bellMenuRef.current && bellMenuRef.current.contains(e.target))
      )
        setOpen(false);

      if (
        profileRef.current &&
        !profileRef.current.contains(e.target) &&
        !(profileMenuRef.current && profileMenuRef.current.contains(e.target))
      )
        setProfileOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setProfileOpen(false);
      }
    };
    // use mousedown to catch clicks earlier and work when rendered inside different containers
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const defaultLogout = () => {
    try {
      localStorage.removeItem("user");
      window.location.href = "/signin";
    } catch (e) {
      console.error("default logout failed", e);
    }
  };

  // If parent did not provide leaveRequests, load and manage them here
  const USER_API_BASE =
    import.meta.env.VITE_USER_API || "http://localhost:4002/api";
  const [localLeaveRequests, setLocalLeaveRequests] = useState([]);

  useEffect(() => {
    let es = null;
    const load = async () => {
      try {
        const stored = localStorage.getItem("user");
        const token = stored ? JSON.parse(stored).token : null;
        if (!token) {
          // fallback to localStorage
          const requests = JSON.parse(
            localStorage.getItem("leaveRequests") || "[]"
          );
          setLocalLeaveRequests(requests);
          return;
        }

        try {
          const res = await fetch(`${USER_API_BASE}/leave-requests`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            setLocalLeaveRequests(data.data?.requests || []);
          } else {
            const requests = JSON.parse(
              localStorage.getItem("leaveRequests") || "[]"
            );
            setLocalLeaveRequests(requests);
          }
        } catch (e) {
          const requests = JSON.parse(
            localStorage.getItem("leaveRequests") || "[]"
          );
          setLocalLeaveRequests(requests);
        }

        // open SSE for live updates when token present
        try {
          const streamUrl = `${USER_API_BASE}/leave-requests/stream?token=${encodeURIComponent(
            token
          )}`;
          es = new EventSource(streamUrl);
          es.addEventListener("leave-created", (ev) => {
            try {
              const d = JSON.parse(ev.data);
              setLocalLeaveRequests((prev) => [d, ...(prev || [])]);
            } catch (e) {}
          });
          es.addEventListener("leave-updated", (ev) => {
            try {
              const d = JSON.parse(ev.data);
              setLocalLeaveRequests((prev) =>
                (prev || []).map((r) => (r._id === d._id ? d : r))
              );
            } catch (e) {}
          });
          es.onerror = () => {};
        } catch (e) {}
      } catch (err) {
        console.warn("Failed to load leave requests from TopNav", err);
      }
    };

    if (typeof leaveRequests === "undefined") load();

    return () => {
      try {
        if (es) es.close();
      } catch (e) {}
    };
  }, [leaveRequests]);

  const effectiveLeaveRequests = Array.isArray(leaveRequests)
    ? leaveRequests
    : localLeaveRequests || [];

  const pendingCount = (effectiveLeaveRequests || []).filter(
    (r) => r.status === "Pending"
  ).length;

  const defaultApprove = async (leaveId) => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      if (token) {
        await fetch(`${USER_API_BASE}/leave-requests/${leaveId}/approve`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ approvedBy: adminUser?._id }),
        });
        setLocalLeaveRequests((prev) =>
          (prev || []).map((r) =>
            r._id === leaveId ? { ...r, status: "Approved" } : r
          )
        );
      } else {
        const requests = JSON.parse(
          localStorage.getItem("leaveRequests") || "[]"
        );
        const updated = requests.map((r) =>
          r._id === leaveId || r.id === leaveId
            ? { ...r, status: "Approved", approvedAt: new Date().toISOString() }
            : r
        );
        localStorage.setItem("leaveRequests", JSON.stringify(updated));
        setLocalLeaveRequests(updated);
      }
    } catch (e) {
      console.error("approve leave failed", e);
    }
  };

  const defaultReject = async (leaveId, reason = "") => {
    try {
      const stored = localStorage.getItem("user");
      const token = stored ? JSON.parse(stored).token : null;
      if (token) {
        await fetch(`${USER_API_BASE}/leave-requests/${leaveId}/reject`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rejectionReason: reason,
            rejectedBy: adminUser?._id,
          }),
        });
        setLocalLeaveRequests((prev) =>
          (prev || []).map((r) =>
            r._id === leaveId ? { ...r, status: "Rejected" } : r
          )
        );
      } else {
        const requests = JSON.parse(
          localStorage.getItem("leaveRequests") || "[]"
        );
        const updated = requests.map((r) =>
          r._id === leaveId || r.id === leaveId
            ? {
                ...r,
                status: "Rejected",
                rejectionReason: reason,
                rejectedAt: new Date().toISOString(),
              }
            : r
        );
        localStorage.setItem("leaveRequests", JSON.stringify(updated));
        setLocalLeaveRequests(updated);
      }
    } catch (e) {
      console.error("reject leave failed", e);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full flex items-center justify-between py-3 px-6 bg-slate-900 border-b border-slate-700 shadow-lg">
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <h1 className="text-4xl font-bold text-slate-100 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-5 flex-shrink-0">
        {/* Notification Bell */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => {
              try {
                const r = ref.current.getBoundingClientRect();
                const dropdownWidth = 320; // w-80
                const left = Math.min(
                  r.left,
                  window.innerWidth - dropdownWidth - 12
                );
                const top = r.bottom + 8;
                setMenuPos({ left, top });
              } catch (err) {
                setMenuPos(null);
              }
              setOpen((v) => !v);
            }}
            className="relative p-2 text-slate-400 hover:bg-slate-800 rounded-lg transition-colors"
            aria-haspopup="true"
            aria-expanded={open}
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
            {pendingCount > 0 && (
              <span
                className="absolute top-1 right-1 w-2 h-2"
                style={{ background: "#732E9B", borderRadius: "9999px" }}
              ></span>
            )}
          </button>

          {open &&
            ReactDOM.createPortal(
              <div
                ref={bellMenuRef}
                className="bg-slate-800 rounded-lg shadow-lg border border-slate-700 z-50"
                style={{
                  position: "fixed",
                  width: 320,
                  left:
                    (menuPos && menuPos.left) ||
                    (ref.current &&
                      Math.min(
                        ref.current.getBoundingClientRect().left,
                        window.innerWidth - 320 - 12
                      )) ||
                    12,
                  top:
                    (menuPos && menuPos.top) ||
                    (ref.current &&
                      ref.current.getBoundingClientRect().bottom + 8) ||
                    48,
                }}
              >
                <div className="p-3 border-b border-slate-700 flex items-center justify-between">
                  <div className="text-sm font-semibold">Leave Requests</div>
                  <button
                    onClick={() => {
                      setOpen(false);
                      if (onViewAllLeave) onViewAllLeave();
                      else window.location.href = "/admin";
                    }}
                    className="text-xs"
                    style={{ color: "#732E9B", textDecoration: "underline" }}
                  >
                    View All
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {effectiveLeaveRequests &&
                  effectiveLeaveRequests.length > 0 ? (
                    effectiveLeaveRequests.map((r) => (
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
                                  (onApproveLeave
                                    ? onApproveLeave
                                    : defaultApprove)(r._id || r.id)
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
                                  } else {
                                    defaultReject(r._id || r.id, "");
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
              </div>,
              document.body
            )}
        </div>

        {/* Profile Section with dropdown */}
        <div
          className="relative flex items-center gap-3 pl-3 border-l border-slate-700"
          ref={profileRef}
        >
          <button
            onClick={() => {
              try {
                const r = profileRef.current.getBoundingClientRect();
                const dropdownWidth = 176; // w-44
                const left = Math.min(
                  r.left,
                  window.innerWidth - dropdownWidth - 12
                );
                const top = r.bottom + 8;
                setProfilePos({ left, top });
              } catch (err) {
                setProfilePos(null);
              }
              setProfileOpen((v) => !v);
            }}
            className="flex items-center gap-3 focus:outline-none"
            aria-haspopup="true"
            aria-expanded={profileOpen}
          >
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-gray-800 truncate">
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
          {profileOpen &&
            ReactDOM.createPortal(
              <div
                ref={profileMenuRef}
                className="bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-50 py-1"
                style={{
                  position: "fixed",
                  width: 176,
                  left:
                    (profilePos && profilePos.left) ||
                    (profileRef.current &&
                      Math.min(
                        profileRef.current.getBoundingClientRect().left,
                        window.innerWidth - 176 - 12
                      )) ||
                    12,
                  top:
                    (profilePos && profilePos.top) ||
                    (profileRef.current &&
                      profileRef.current.getBoundingClientRect().bottom + 8) ||
                    48,
                }}
              >
                <button
                  onClick={() => (onLogout ? onLogout() : defaultLogout())}
                  className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
                >
                  Logout
                </button>
              </div>,
              document.body
            )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
