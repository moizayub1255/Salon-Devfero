import React from "react";
import AdminLayout from "../admin-dashoard/AdminLayout";
import MarketingTab from "../admin-dashoard/adminComp/MarketingTab";

const AdminMarketingPage = () => {
  return (
    <AdminLayout title="Marketing & Social Media">
      <MarketingTab />
    </AdminLayout>
  );
};

export default AdminMarketingPage;
