import React, { useMemo, useState } from "react";

const AdminServices = ({
  services,
  staffUsers,
  editingServiceId,
  editingService,
  setEditingServiceId,
  setEditingService,
  onUpdateService,
  onDeleteService,
  svcForm,
  setSvcForm,
  onCreateService,
  toggleStaffService,
  toggleEditingStaffService,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query || !query.trim()) return services || [];
    const q = query.trim().toLowerCase();
    return (services || []).filter(
      (s) =>
        (s.name || "").toString().toLowerCase().includes(q) ||
        (s.key || "").toString().toLowerCase().includes(q)
    );
  }, [services, query]);
  return (
    <>
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Create Service</h2>
        <form onSubmit={onCreateService}>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border border-gray-300 text-left">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Key</th>
                  <th className="border p-2">Name</th>
                  <th className="border p-2">Duration (min)</th>
                  <th className="border p-2">Price</th>
                  <th className="border p-2">Staff Members</th>
                  <th className="border p-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2">
                    <input
                      placeholder="Service key (e.g., haircut)"
                      value={svcForm.key}
                      onChange={(e) =>
                        setSvcForm((s) => ({ ...s, key: e.target.value }))
                      }
                      className="p-2 w-full border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      placeholder="Service name"
                      value={svcForm.name}
                      onChange={(e) =>
                        setSvcForm((s) => ({ ...s, name: e.target.value }))
                      }
                      className="p-2 w-full border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      type="number"
                      placeholder="Duration (min)"
                      min="0"
                      value={svcForm.duration}
                      onChange={(e) =>
                        setSvcForm((s) => ({
                          ...s,
                          duration: e.target.value,
                        }))
                      }
                      className="p-2 w-full border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <input
                      type="number"
                      placeholder="Price"
                      min="0"
                      step="0.01"
                      value={svcForm.price}
                      onChange={(e) =>
                        setSvcForm((s) => ({
                          ...s,
                          price: e.target.value,
                        }))
                      }
                      className="p-2 w-full border rounded"
                    />
                  </td>
                  <td className="border p-2">
                    <div className="max-h-32 overflow-y-auto">
                      {staffUsers.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                          No staff available
                        </p>
                      ) : (
                        staffUsers.map((s) => (
                          <label key={s._id} className="flex items-center mb-2">
                            <input
                              type="checkbox"
                              checked={
                                svcForm.staffIds &&
                                svcForm.staffIds.includes(s.staffId)
                              }
                              onChange={() => toggleStaffService(s.staffId)}
                              className="mr-2"
                            />
                            <span className="text-sm">{s.name}</span>
                          </label>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="border p-2 text-center">
                    <button
                      type="submit"
                      className="bg-[#C59D5F] text-white px-4 py-2 rounded"
                    >
                      Create
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden bg-white rounded-lg shadow-md p-4 space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Service Key
              </label>
              <input
                placeholder="Service key (e.g., haircut)"
                value={svcForm.key}
                onChange={(e) =>
                  setSvcForm((s) => ({ ...s, key: e.target.value }))
                }
                className="p-2 w-full border rounded"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">
                Service Name
              </label>
              <input
                placeholder="Service name"
                value={svcForm.name}
                onChange={(e) =>
                  setSvcForm((s) => ({ ...s, name: e.target.value }))
                }
                className="p-2 w-full border rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Duration (min)
                </label>
                <input
                  type="number"
                  placeholder="Enter duration in minutes"
                  min="0"
                  value={svcForm.duration}
                  onChange={(e) =>
                    setSvcForm((s) => ({
                      ...s,
                      duration: e.target.value,
                    }))
                  }
                  className="p-2 w-full border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Price ($)
                </label>
                <input
                  type="number"
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  value={svcForm.price}
                  onChange={(e) =>
                    setSvcForm((s) => ({
                      ...s,
                      price: e.target.value,
                    }))
                  }
                  className="p-2 w-full border rounded"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">
                Staff Members
              </label>
              <div className="max-h-40 overflow-y-auto space-y-2 border rounded p-2">
                {staffUsers.length === 0 ? (
                  <p className="text-gray-500 text-sm">No staff available</p>
                ) : (
                  staffUsers.map((s) => (
                    <label key={s._id} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={
                          svcForm.staffIds &&
                          svcForm.staffIds.includes(s.staffId)
                        }
                        onChange={() => toggleStaffService(s.staffId)}
                        className="mr-2"
                      />
                      <span className="text-sm">{s.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-[#C59D5F] text-white px-4 py-2 rounded font-semibold"
            >
              Create Service
            </button>
          </div>
        </form>
      </section>

      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">All Services</h2>
          <div className="flex items-center gap-2">
            <button
              title="Search services"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 rounded hover:bg-gray-100"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 21l-4.35-4.35"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="11"
                  cy="11"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="mb-4 flex gap-2">
            <input
              placeholder="Search service by name or key"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border p-2 rounded w-80"
            />
            <button
              onClick={() => setQuery("")}
              className="px-3 py-2 bg-gray-200 rounded"
            >
              Clear
            </button>
          </div>
        )}

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full border text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">Key</th>
                <th className="border px-2 py-1">Name</th>
                <th className="border px-2 py-1">Duration</th>
                <th className="border px-2 py-1">Price</th>
                <th className="border px-2 py-1">Staff Members</th>
                <th className="border px-2 py-1">Action</th>
              </tr>
            </thead>
            <tbody>
              {(filtered || []).length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400 py-8">
                    No services
                  </td>
                </tr>
              )}
              {filtered.map((s) => {
                const id = s._id || s.key;
                const isEditing = editingServiceId === id;
                return (
                  <tr key={id}>
                    <td className="border px-2 py-1 font-mono">{s.key}</td>
                    <td className="border px-2 py-1">
                      {isEditing ? (
                        <input
                          className="border p-1 w-full"
                          value={editingService?.name || ""}
                          onChange={(e) =>
                            setEditingService((st) => ({
                              ...st,
                              name: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        s.name
                      )}
                    </td>
                    <td className="border px-2 py-1">
                      {isEditing ? (
                        <input
                          className="border p-1 w-20"
                          type="number"
                          value={editingService?.duration || 0}
                          onChange={(e) =>
                            setEditingService((st) => ({
                              ...st,
                              duration: parseInt(e.target.value || 0),
                            }))
                          }
                        />
                      ) : (
                        `${s.duration} min`
                      )}
                    </td>
                    <td className="border px-2 py-1">
                      {isEditing ? (
                        <input
                          className="border p-1 w-24"
                          type="number"
                          step="0.01"
                          value={editingService?.price || 0}
                          onChange={(e) =>
                            setEditingService((st) => ({
                              ...st,
                              price: parseFloat(e.target.value || 0),
                            }))
                          }
                        />
                      ) : (
                        `$${s.price}`
                      )}
                    </td>
                    <td className="border px-2 py-1">
                      {isEditing ? (
                        <div className="max-h-32 overflow-y-auto">
                          {staffUsers.length === 0 ? (
                            <p className="text-gray-500 text-sm">
                              No staff available
                            </p>
                          ) : (
                            staffUsers.map((st) => (
                              <label
                                key={st._id}
                                className="flex items-center mb-2"
                              >
                                <input
                                  type="checkbox"
                                  checked={
                                    editingService?.staffIds &&
                                    editingService.staffIds.includes(st.staffId)
                                  }
                                  onChange={() =>
                                    toggleEditingStaffService(st.staffId)
                                  }
                                  className="mr-2"
                                />
                                <span className="text-sm">{st.name}</span>
                              </label>
                            ))
                          )}
                        </div>
                      ) : (
                        <div>
                          {(s.staffIds || []).length > 0 ? (
                            (s.staffIds || []).map((staffId) => {
                              const staff = staffUsers.find(
                                (st) => st.staffId === staffId
                              );
                              return (
                                <div key={staffId} className="text-xs">
                                  {staff?.name || staffId}
                                </div>
                              );
                            })
                          ) : (
                            <span className="text-gray-500 text-xs">
                              No staff assigned
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="border px-2 py-1 text-right space-x-2">
                      {isEditing ? (
                        <>
                          <select
                            className="border p-1 rounded mr-2"
                            value={editingService?.paymentMethod || ""}
                            onChange={(e) =>
                              setEditingService((st) => ({
                                ...st,
                                paymentMethod: e.target.value,
                              }))
                            }
                          >
                            <option value="">Select Payment</option>
                            <option value="Cash">Cash</option>
                            <option value="Credit Card">Credit Card</option>
                            <option value="Online">Online</option>
                            <option value="Not Paid">Not Paid</option>
                          </select>
                          <button
                            className="bg-green-500 text-white px-3 py-1 rounded"
                            onClick={() => onUpdateService(id, editingService)}
                          >
                            Save
                          </button>
                          <button
                            className="bg-gray-300 px-3 py-1 rounded"
                            onClick={() => {
                              setEditingServiceId(null);
                              setEditingService(null);
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="bg-[#C59D5F] text-white px-3 py-1 rounded mr-2 flex items-center gap-1"
                            onClick={() => {
                              setEditingServiceId(id);
                              setEditingService({
                                name: s.name,
                                duration: s.duration,
                                price: s.price,
                                key: s.key,
                                staffIds: s.staffIds || [],
                                paymentMethod: s.paymentMethod || "",
                              });
                            }}
                          >
                            Edit
                            {s.paymentMethod === "Not Paid" && (
                              <span title="Payment not paid">
                                <svg
                                  width="16"
                                  height="16"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    fill="#732E9B"
                                  />
                                  <path
                                    d="M12 8v4"
                                    stroke="#fff"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                  />
                                  <circle cx="12" cy="16" r="1" fill="#fff" />
                                </svg>
                              </span>
                            )}
                          </button>
                          <button
                            className="bg-red-500 text-white px-3 py-1 rounded"
                            onClick={() => onDeleteService(id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {(filtered || []).length === 0 && (
            <div className="text-center text-gray-400 py-8">No services</div>
          )}
          {filtered.map((s) => {
            const id = s._id || s.key;
            const isEditing = editingServiceId === id;
            return (
              <div
                key={id}
                className="bg-white rounded-lg shadow-md border border-gray-200 p-4 space-y-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-gray-500 font-semibold">Key</p>
                    <p className="font-mono font-semibold">{s.key}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 font-semibold">Price</p>
                    <p className="text-lg font-bold text-[#C59D5F]">
                      {isEditing ? (
                        <input
                          className="border p-1 w-24"
                          type="number"
                          step="0.01"
                          value={editingService?.price || 0}
                          onChange={(e) =>
                            setEditingService((st) => ({
                              ...st,
                              price: parseFloat(e.target.value || 0),
                            }))
                          }
                        />
                      ) : (
                        `$${s.price}`
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 font-semibold mb-1">
                    Service Name
                  </p>
                  <p className="font-semibold">
                    {isEditing ? (
                      <input
                        className="border p-1 w-full"
                        value={editingService?.name || ""}
                        onChange={(e) =>
                          setEditingService((st) => ({
                            ...st,
                            name: e.target.value,
                          }))
                        }
                      />
                    ) : (
                      s.name
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 font-semibold mb-1">
                    Duration
                  </p>
                  <p>
                    {isEditing ? (
                      <input
                        className="border p-1 w-24"
                        type="number"
                        value={editingService?.duration || 0}
                        onChange={(e) =>
                          setEditingService((st) => ({
                            ...st,
                            duration: parseInt(e.target.value || 0),
                          }))
                        }
                      />
                    ) : (
                      `${s.duration} min`
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 font-semibold mb-2">
                    Staff Members
                  </p>
                  {isEditing ? (
                    <div className="max-h-40 overflow-y-auto space-y-2 border rounded p-2">
                      {staffUsers.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                          No staff available
                        </p>
                      ) : (
                        staffUsers.map((st) => (
                          <label key={st._id} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={
                                editingService?.staffIds &&
                                editingService.staffIds.includes(st.staffId)
                              }
                              onChange={() =>
                                toggleEditingStaffService(st.staffId)
                              }
                              className="mr-2"
                            />
                            <span className="text-sm">{st.name}</span>
                          </label>
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="text-sm">
                      {(s.staffIds || []).length > 0 ? (
                        <div className="space-y-1">
                          {(s.staffIds || []).map((staffId) => {
                            const staff = staffUsers.find(
                              (st) => st.staffId === staffId
                            );
                            return (
                              <div
                                key={staffId}
                                className="bg-gray-100 px-2 py-1 rounded inline-block mr-2 mb-2"
                              >
                                {staff?.name || staffId}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-gray-500">No staff assigned</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  {isEditing ? (
                    <>
                      <button
                        className="flex-1 bg-green-500 text-white px-3 py-2 rounded font-semibold"
                        onClick={() => onUpdateService(id, editingService)}
                      >
                        Save
                      </button>
                      <button
                        className="flex-1 bg-gray-300 px-3 py-2 rounded font-semibold"
                        onClick={() => {
                          setEditingServiceId(null);
                          setEditingService(null);
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="flex-1 bg-[#C59D5F] text-white px-3 py-2 rounded font-semibold"
                        onClick={() => {
                          setEditingServiceId(id);
                          setEditingService({
                            name: s.name,
                            duration: s.duration,
                            price: s.price,
                            key: s.key,
                            staffIds: s.staffIds || [],
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="flex-1 bg-red-500 text-white px-3 py-2 rounded font-semibold"
                        onClick={() => onDeleteService(id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};

export default AdminServices;
