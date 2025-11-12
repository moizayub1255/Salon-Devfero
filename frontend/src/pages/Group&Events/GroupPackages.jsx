import React from "react";
import Layout from "../../components/Layout";
import GroupHero from "./groupComponents/GroupHero";
import GroupHuman from "./groupComponents/GroupHuman"
import GroupHuman2 from "./groupComponents/GroupHuman-2";
import GroupForm from "./groupComponents/GroupForm";
import GroupQuesAccordian from "./groupComponents/GroupQuesAccordian"
import GroupUs from "./groupComponents/GroupUs";
import PrivateCarousel from './PrivateComponents/PrivateCarousel'

const GroupPackages = () => {
  return (
    <Layout>
      <GroupHero />
      <GroupHuman />
      <GroupHuman2 />
      <PrivateCarousel />
      <GroupForm />
      <GroupQuesAccordian />
      <GroupUs />
    </Layout>
  );
};

export default GroupPackages;