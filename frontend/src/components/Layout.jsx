import React from 'react'
import Header from './Header'
import Navigation from './Navigation'
import Footer from './Footer'

const Layout = ({children}) => {
  return (
    <div>
        <Header/>
        <Navigation />
        <main>{children}</main>
        <Footer/>
    </div>
  )
}

export default Layout