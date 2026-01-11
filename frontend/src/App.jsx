import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Login from './pages/Login'
import About from './pages/About'
import Collection from './pages/Collection.jsx'
// import Contact from './pages/Contact'
import PlaceOrder from './pages/PlaceOrder'
import Orders from './pages/Orders'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Footer from './components/Footer'
import SearchBar from './components/SearchBar'
import Subscriptions from './pages/Subscriptions';
import ScrollToTop from './components/ScrollToTop';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import UserSubscription from './pages/UserSubcription.jsx'

const App = () => {
  return (
    <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw]'>
      <ToastContainer />
      <Navbar />
      <SearchBar />
      <ScrollToTop />
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/about' element={<About />} />
        <Route path='/collection' element={<Collection />} />
        {/* <Route path='/contact' element={<Contact />} /> */}
        <Route path='/product/:productId' element={<Product />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/login' element={<Login />} />
        <Route path='/place-order' element={<PlaceOrder />} />
        <Route path='/orders' element={<Orders />} />
        <Route path='/user-subscription' element={<UserSubscription />} />
      </Routes>
      <Footer />

    </div>
  )
}

export default App
