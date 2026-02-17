import React from "react";
import { THEME } from "../../config/theme";

const AdminWalkIns = ({ walkInCustomers, staffUsers }) => {
  // Helper function to get staff info - looks by staffId first, then by user ID
  const getStaffInfo = (staffId) => {
    // First try to find by staffId (admin-assigned ID like STAFF001)
    let staff = staffUsers.find((s) => s.staffId === staffId);

    // If not found, try to find by user ID (MongoDB ID)
    if (!staff) {
      staff = staffUsers.find((s) => s._id === staffId || s.id === staffId);
    }

    return staff;
  };

  return (
    <section className="mb-8">
      {/* <h2 className="text-2xl font-bold mb-4">Walk-In Payments</h2> */}

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">Date</th>
              <th className="border px-2 py-1">Staff</th>
              <th className="border px-2 py-1">Client Name</th>
              <th className="border px-2 py-1">Service</th>
              <th className="border px-2 py-1">Amount</th>
            </tr>
          </thead>
          <tbody>
            {walkInCustomers.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-gray-400 py-8">
                  No walk-in payments recorded
                </td>
              </tr>
            )}
            {walkInCustomers.map((w) => {
              const staff = getStaffInfo(w.staffId);
              const staffName = staff?.name || "Unknown Staff";
              const staffId = staff?.staffId || w.staffId;

              return (
                <tr key={w._id}>
                  <td className="border px-2 py-1">
                    {new Date(w.createdAt).toLocaleDateString()}
                  </td>
                  <td className="border px-2 py-1">
                    <div>
                      <p className="font-semibold">{staffName}</p>
                      <p className="text-xs text-gray-500">ID: {staffId}</p>
                    </div>
                  </td>
                  <td className="border px-2 py-1">{w.clientName}</td>
                  <td className="border px-2 py-1">{w.serviceTaken}</td>
                  <td
                    className="border px-2 py-1 font-semibold"
                    style={{ color: THEME.PRIMARY }}
                  >
                    ${w.amountReceived}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {walkInCustomers.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            No walk-in payments recorded
          </div>
        )}
        {walkInCustomers.map((w) => {
          const staff = getStaffInfo(w.staffId);
          const staffName = staff?.name || "Unknown Staff";
          const staffId = staff?.staffId || w.staffId;

          return (
            <div
              key={w._id}
              className="card rounded-lg shadow-md border border-gray-200 p-4 space-y-3"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-gray-500 font-semibold">Date</p>
                  <p className="font-semibold">
                    {new Date(w.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 font-semibold">Amount</p>
                  <p
                    className="text-lg font-bold"
                    style={{ color: THEME.PRIMARY }}
                  >
                    ${w.amountReceived}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <p className="text-xs text-gray-500 font-semibold mb-1">
                  Staff
                </p>
                <p className="font-semibold text-base">{staffName}</p>
                <p className="text-sm text-gray-600">Staff ID: {staffId}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 font-semibold mb-1">
                  Client Name
                </p>
                <p className="font-semibold">{w.clientName}</p>
              </div>

              <div>
                <p className="text-xs text-gray-500 font-semibold mb-1">
                  Service
                </p>
                <p className="font-semibold">{w.serviceTaken}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AdminWalkIns;

