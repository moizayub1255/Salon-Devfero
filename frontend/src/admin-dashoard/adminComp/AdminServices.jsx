import React from "react";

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
  return (
    <>
      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Create Service</h2>
        <form onSubmit={onCreateService}>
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
                    placeholder="60"
                    value={svcForm.duration}
                    onChange={(e) =>
                      setSvcForm((s) => ({
                        ...s,
                        duration: parseInt(e.target.value) || 60,
                      }))
                    }
                    className="p-2 w-full border rounded"
                  />
                </td>
                <td className="border p-2">
                  <input
                    type="number"
                    placeholder="0"
                    step="0.01"
                    value={svcForm.price}
                    onChange={(e) =>
                      setSvcForm((s) => ({
                        ...s,
                        price: parseFloat(e.target.value) || 0,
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
        </form>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-4">All Services</h2>
        <div className="overflow-x-auto">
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
              {services.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-gray-400">
                    No services
                  </td>
                </tr>
              )}
              {services.map((s) => {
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
                            className="bg-[#C59D5F] text-white px-3 py-1 rounded mr-2"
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
      </section>
    </>
  );
};

export default AdminServices;
