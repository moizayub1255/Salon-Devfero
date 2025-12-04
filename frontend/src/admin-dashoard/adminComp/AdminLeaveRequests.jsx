import React, { useState, useMemo } from "react";
import { useToast } from "../../components/Toast";

const AdminLeaveRequests = ({
  leaveRequests,
  onApprove,
  onReject,
  loading,
}) => {
  const [filterStatus, setFilterStatus] = useState("Pending");
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const toast = useToast();

  const filteredRequests = useMemo(() => {
    if (!leaveRequests) return [];

    if (filterStatus === "All") {
      return leaveRequests;
    }

    return leaveRequests.filter((r) => r.status === filterStatus);
  }, [leaveRequests, filterStatus]);

  const handleApproveClick = (leaveId) => {
    onApprove(leaveId);
  };

  const handleRejectClick = (leaveId) => {
    setSelectedLeaveId(leaveId);
    setShowRejectModal(true);
  };

  const handleRejectSubmit = () => {
    if (!rejectionReason.trim()) {
      toast.push("Please provide a rejection reason", "error");
      return;
    }
    onReject(selectedLeaveId, rejectionReason);
    setShowRejectModal(false);
    setRejectionReason("");
    setSelectedLeaveId(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "bg-green-100 text-green-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Leave Requests</h2>
          <p className="text-gray-600 mt-1">
            Review and manage staff leave requests
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Total Requests</p>
          <p className="text-2xl font-bold text-gray-900">
            {leaveRequests.length}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex gap-2 overflow-x-auto">
          {["All", "Pending", "Approved", "Rejected"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? "bg-gradient-to-r from-rose-400 to-pink-400 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {status}
              {status === "Pending" && leaveRequests.length > 0 && (
                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                  {leaveRequests.filter((r) => r.status === "Pending").length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Leave Requests List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-lg border border-gray-200 p-6 text-center text-gray-600">
            Loading leave requests...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-600 mb-2">
              No {filterStatus.toLowerCase()} leave requests
            </p>
            <p className="text-sm text-gray-500">
              {filterStatus === "Pending"
                ? "All leave requests have been reviewed"
                : "There are no requests in this category"}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <div
              key={request._id || request.id}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {request.staffName || "Unknown Staff"}
                    </h3>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                    <div>
                      <p className="text-gray-600">Leave Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(request.leaveDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Duration</p>
                      <p className="font-medium text-gray-900">
                        {request.duration || "1 day"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Type</p>
                      <p className="font-medium text-gray-900">
                        {request.leaveType || "Casual"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Requested</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(request.requestedAt || new Date())}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-gray-600 text-sm font-medium mb-1">
                      Reason
                    </p>
                    <p className="text-gray-900 text-sm">
                      {request.reason || "No reason provided"}
                    </p>
                  </div>
                  {request.status === "Rejected" && request.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-700 text-sm">
                        <span className="font-medium">Rejection Reason:</span>{" "}
                        {request.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {request.status === "Pending" && (
                  <div className="flex gap-3 md:flex-col">
                    <button
                      onClick={() =>
                        handleApproveClick(request._id || request.id)
                      }
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-rose-400 to-pink-400 text-white rounded-lg hover:from-rose-500 hover:to-pink-500 transition-colors font-medium text-sm"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        handleRejectClick(request._id || request.id)
                      }
                      className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <svg
                  className="w-6 h-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4v2m0 6v.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
                  ></path>
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Reject Leave Request
              </h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason <span className="text-red-600">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explain why this leave request is rejected..."
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason("");
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectSubmit}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                >
                  Reject Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminLeaveRequests;
