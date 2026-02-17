import React from "react";
import AdminPayments from "../admin-dashoard/adminComp/AdminPayments";
import AdminLayout from "../admin-dashoard/AdminLayout";

const AdminPaymentsPage = () => {
  return (
    <AdminLayout title="Payments & Invoices">
      <AdminPayments />
    </AdminLayout>
  );
};

export default AdminPaymentsPage;
