import React from 'react'
import Layout from '../../components/Layout'
import PrivateHero from './PrivateComponents/PrivateHero'
import PrivateHuman from './PrivateComponents/PrivateHuman'
import ClientReview from './PrivateComponents/ClientReviews'
import PrivateCrousel from './PrivateComponents/PrivateCarousel'
import GroupForm from './groupComponents/GroupForm'
import GroupUs from './groupComponents/GroupUs'

const PrivateEvents = () => {
  return (
    <Layout>
      <PrivateHero />
      <PrivateHuman />
      <ClientReview />
      <PrivateCrousel />
      <GroupForm />
      <GroupUs />
    </Layout>
  )
}

export default PrivateEvents