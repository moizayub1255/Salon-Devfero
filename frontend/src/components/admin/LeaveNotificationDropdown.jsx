import React, { useState } from "react";

const LeaveNotificationDropdown = ({ leaveRequests = [], onViewAllClick }) => {
  const [isOpen, setIsOpen] = useState(false);

  const pendingRequests = leaveRequests
    .filter((r) => r.status === "Pending")
    .slice(0, 5);

  const pendingCount = leaveRequests.filter(
    (r) => r.status === "Pending"
  ).length;

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="absolute">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
        title="Leave Requests"
      >
        <svg
          className="w-5 h-5 text-gray-600 group-hover:text-gray-900 transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          ></path>
        </svg>
        {pendingCount > 0 && (
          <span className="absolute -top-1 -right-1 text-xs bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold">
            {pendingCount > 9 ? "9+" : pendingCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-30"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Dropdown Panel */}
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-40 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-rose-400 to-pink-400 px-4 py-3">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-bold text-sm">Leave Requests</h3>
                {pendingCount > 0 && (
                  <span className="bg-white text-rose-500 text-xs font-bold px-2.5 py-1 rounded-full">
                    {pendingCount} Pending
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="max-h-96 overflow-y-auto">
              {pendingRequests.length === 0 ? (
                <div className="p-4 text-center">
                  <svg
                    className="w-12 h-12 mx-auto text-gray-300 mb-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.5"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  <p className="text-gray-600 text-sm font-medium">
                    No pending requests
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    All leave requests have been reviewed
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {pendingRequests.map((request) => (
                    <div
                      key={request._id || request.id}
                      className="p-3 hover:bg-gray-50 transition-colors cursor-pointer border-l-4 border-rose-400"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {request.staffName || "Unknown Staff"}
                          </p>
                          <p className="text-xs text-gray-600 truncate mt-0.5">
                            {request.leaveType || "Casual"} Leave
                          </p>
                          <div className="flex gap-2 mt-1 flex-wrap">
                            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded">
                              {formatDate(request.leaveDate)}
                            </span>
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                              {request.duration || "1 day"}
                            </span>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-rose-400 to-pink-400 flex items-center justify-center">
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              ></path>
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer with View All Button */}
            {leaveRequests.length > 0 && (
              <div className="border-t border-gray-200 p-3 bg-gray-50">
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onViewAllClick?.();
                  }}
                  className="w-full text-center text-sm font-medium text-rose-600 hover:text-rose-700 py-2 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  View All Leave Requests
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LeaveNotificationDropdown;
