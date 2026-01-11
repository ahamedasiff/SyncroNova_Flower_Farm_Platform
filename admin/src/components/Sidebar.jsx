import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { assets } from '../assets/assets'

const Sidebar = () => {
  const [productsOpen, setProductsOpen] = useState(true)
  const [locationsOpen, setLocationsOpen] = useState(true)

  return (
    <div className='w-[18%] min-h-screen border-r-2'>
      <div className='flex flex-col gap-4 pt-6 pl-[20%] text-[15px]'>
        {/* Products Group */}
        <div>
          <button
            onClick={() => setProductsOpen(!productsOpen)}
            className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l w-full hover:bg-gray-50'
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <p className='hidden md:block font-semibold'>Products</p>
          </button>

          {productsOpen && (
            <div className='ml-4 mt-2 flex flex-col gap-2'>
              <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l' to="/add">
                <img className='w-5 h-5' src={assets.add_icon} alt="" />
                <p className='hidden md:block'>Add Items</p>
              </NavLink>
              <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l' to="/list">
                <img className='w-5 h-5' src={assets.order_icon} alt="" />
                <p className='hidden md:block'>List Items</p>
              </NavLink>
              <NavLink
                className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
                to="/expired"
              >
                <svg
                  className="w-5 h-5 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="hidden md:block text-red-600">Expired Products</p>
              </NavLink>
            </div>
          )}
        </div>

        {/* Location Group */}
        <div>
          <button
            onClick={() => setLocationsOpen(!locationsOpen)}
            className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l w-full hover:bg-gray-50'
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <p className='hidden md:block font-semibold'>Location</p>
          </button>

          {locationsOpen && (
            <div className='ml-4 mt-2 flex flex-col gap-2'>
              <NavLink
                className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
                to="/add-pickup"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <p className="hidden md:block">Add Pickup Location</p>
              </NavLink>

              <NavLink
                className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
                to="/list-pickup"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  />
                </svg>
                <p className="hidden md:block">Pickup Locations</p>
              </NavLink>
            </div>
          )}
        </div>

        {/* Add Subscription Plan */}
        <NavLink
          className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
          to="/add-subscription"
        >
          <svg
            className="w-5 h-5 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="hidden md:block text-purple-600">Add Subscription</p>
        </NavLink>

        {/* List Subscription Plans */}
        <NavLink
          className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
          to="/list-subscriptions"
        >
          <svg
            className="w-5 h-5 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
            />
          </svg>
          <p className="hidden md:block text-purple-600">Subscription Plans</p>
        </NavLink>

        {/* User Subscriptions */}
        <NavLink
          className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
          to="/user-subscriptions"
        >
          <svg
            className="w-5 h-5 text-indigo-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <p className="hidden md:block text-indigo-600">User Subscriptions</p>
        </NavLink>

        <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l' to="/orders">
          <img className='w-5 h-5' src={assets.order_icon} alt="" />
          <p className='hidden md:block'>Orders</p>
        </NavLink>
      </div>
    </div>
  )
}

export default Sidebar

// import React from 'react'
// import { NavLink } from 'react-router-dom'
// import { assets } from '../assets/assets'

// const Sidebar = () => {
//   return (
//     <div className='w-[18%] min-h-screen border-r-2'>
//       <div className='flex flex-col gap-4 pt-6 pl-[20%] text-[15px]'>
//         <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-1' to="/add">
//             <img className='w-5 h-5' src={assets.add_icon} alt="" />
//             <p className='hidden md:block'>Add Items</p>
//         </NavLink>
//         <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-1' to="/list">
//             <img className='w-5 h-5' src={assets.order_icon} alt="" />
//             <p className='hidden md:block'>List Items</p>
//         </NavLink>
//         {/* Expired Products */}
//         <NavLink
//           className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
//           to="/expired"
//         >
//           <svg
//             className="w-5 h-5 text-red-600"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//             />
//           </svg>
//           <p className="hidden md:block text-red-600">Expired Products</p>
//         </NavLink>

//         {/* Add Pickup Location */}
//         <NavLink
//           className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
//           to="/add-pickup"
//         >
//           <svg
//             className="w-5 h-5"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
//             />
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
//             />
//           </svg>
//           <p className="hidden md:block">Add Pickup Location</p>
//         </NavLink>

//         {/* List Pickup Locations */}
//         <NavLink
//           className="flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-l"
//           to="/list-pickup"
//         >
//           <svg
//             className="w-5 h-5"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
//             />
//           </svg>
//           <p className="hidden md:block">Pickup Locations</p>
//         </NavLink>

//         <NavLink className='flex items-center gap-3 border border-gray-300 border-r-0 px-3 py-2 rounded-1' to="/orders">
//             <img className='w-5 h-5' src={assets.order_icon} alt="" />
//             <p className='hidden md:block'>Orders</p>
//         </NavLink>
//       </div>
//     </div>
//   )
// }

// export default Sidebar
