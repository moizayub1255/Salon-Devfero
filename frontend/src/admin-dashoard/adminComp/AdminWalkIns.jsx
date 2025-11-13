import React from "react";

const AdminWalkIns = ({ walkInCustomers, staffUsers }) => {
  return (
    <section className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Walk-In Payments</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">Date</th>
              <th className="border px-2 py-1">Staff ID</th>
              <th className="border px-2 py-1">Staff Name</th>
              <th className="border px-2 py-1">Client Name</th>
              <th className="border px-2 py-1">Service</th>
              <th className="border px-2 py-1">Amount</th>
            </tr>
          </thead>
          <tbody>
            {walkInCustomers.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-gray-400">
                  No walk-in payments recorded
                </td>
              </tr>
            )}
            {walkInCustomers.map((w) => {
              const staffName = staffUsers.find(
                (s) => s.staffId === w.staffId
              )?.name;
              return (
                <tr key={w._id}>
                  <td className="border px-2 py-1">
                    {new Date(w.createdAt).toLocaleDateString()}
                  </td>
                  <td className="border px-2 py-1">{w.staffId}</td>
                  <td className="border px-2 py-1">{staffName || "Unknown"}</td>
                  <td className="border px-2 py-1">{w.clientName}</td>
                  <td className="border px-2 py-1">{w.serviceTaken}</td>
                  <td className="border px-2 py-1">${w.amountReceived}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default AdminWalkIns;
