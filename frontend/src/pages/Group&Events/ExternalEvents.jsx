import React from 'react'
import Layout from '../../components/Layout'
import ExternalHero from './ExternalComponents/ExternalHero'
import ExternalHuman from './ExternalComponents/ExternalHuman'
import PrivateCarousel from './PrivateComponents/PrivateCarousel'
import GroupForm from './groupComponents/GroupForm'
import GroupUs from './groupComponents/GroupUs'

const ExternalEvents = () => {
  return (
    <Layout>
        <ExternalHero />
        <ExternalHuman />
        <PrivateCarousel />
        <GroupForm />
        <GroupUs />
    </Layout>
  )
}

export default ExternalEvents