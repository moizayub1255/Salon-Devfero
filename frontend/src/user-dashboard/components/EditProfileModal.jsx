import React, { useEffect } from "react";
import EditProfile from "../../components/EditProfile";
import { THEME } from "../../config/theme";

const EditProfileModal = ({ isOpen, onClose, initialUser }) => {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{
          backgroundColor: `rgba(0, 0, 0, 0.5)`,
          backdropFilter: "blur(8px)",
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-md md:max-w-lg w-full bg-white rounded-3xl shadow-2xl z-50 animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-hidden"
        style={{
          boxShadow: "0 25px 50px -12px rgba(212, 51, 101, 0.3)",
          border: `1px solid ${THEME.PRIMARY}20`,
        }}
      >
        {/* Header */}
        <div
          className="p-6 pb-4 relative"
          style={{
            background: `linear-gradient(135deg, ${THEME.PRIMARY} 0%, ${THEME.PRIMARY_DARK} 100%)`,
            borderBottom: `1px solid ${THEME.PRIMARY}40`,
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg"
                style={{ border: `1px solid ${THEME.PRIMARY_LIGHT}60` }}
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <div>
                <h2
                  className="text-2xl font-bold leading-tight"
                  style={{
                    color: "white",
                    textShadow: "0 1px 2px rgba(0,0,0,0.4)",
                  }}
                >
                  Edit Profile
                </h2>
                <p
                  className="text-white/95 text-sm mt-1"
                  style={{ textShadow: "0 1px 1px rgba(0,0,0,0.3)" }}
                >
                  Update your personal information
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-2xl transition-all duration-200 flex items-center justify-center"
              aria-label="Close"
              style={{ width: "40px", height: "40px" }}
            >
              <svg
                className="w-6 h-6 text-white/90 hover:text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 pb-8 max-h-[70vh] overflow-y-auto">
          <EditProfile initialUser={initialUser} onClose={onClose} />
        </div>
      </div>
    </>
  );
};

export default EditProfileModal;
