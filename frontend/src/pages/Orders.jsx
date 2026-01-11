import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Title from '../components/Title';
import { toast } from 'react-toastify';
import axios from 'axios';

const backendUrl = 'http://localhost:5000';

const Orders = () => {
  const navigate = useNavigate();
  const currency = '$';
  const [orderData, setOrderData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check if user is logged in
  const token = localStorage.getItem('token');
  const isLoggedIn = !!token;

  // Fetch orders from backend
  const loadOrderData = async () => {
    try {
      if (!isLoggedIn) {
        setLoading(false);
        return;
      }

      setLoading(true);
      const response = await axios.get(`${backendUrl}/api/order/user-orders`, {
        headers: { token }
      });

      if (response.data.success) {
        setOrderData(response.data.orders);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  // Dummy order data (will be fetched from backend)
  const dummyOrders = [
    {
      id: '1',
      orderNumber: 'FF170289001',
      status: 'completed',
      orderType: 'retail',
      totalAmount: 135.50,
      orderedAt: '2024-01-15T10:30:00',
      pickupDate: '2024-01-16',
      pickupTime: '14:00',
      pickupLocation: {
        name: 'Sydney CBD Pickup Point',
        address: '123 George St, Sydney NSW 2000',
      },
      items: [
        {
          productName: 'Red Rose Bouquet',
          productImage: 'https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=500',
          selectedSize: 'Medium',
          quantity: 2,
          unitPrice: 75,
          totalPrice: 150,
        },
      ],
    },
    {
      id: '2',
      orderNumber: 'FF170289002',
      status: 'ready_for_pickup',
      orderType: 'retail',
      totalAmount: 60.50,
      orderedAt: '2024-01-14T14:20:00',
      pickupDate: '2024-01-15',
      pickupTime: '16:00',
      pickupLocation: {
        name: 'Melbourne Central Pickup',
        address: '456 Bourke St, Melbourne VIC 3000',
      },
      items: [
        {
          productName: 'Sunflower Stems',
          productImage: 'https://images.unsplash.com/photo-1597848212624-e530bb7d823f?w=500',
          selectedSize: null,
          quantity: 10,
          unitPrice: 5.50,
          totalPrice: 55,
        },
      ],
    },
    {
      id: '3',
      orderNumber: 'FF170289003',
      status: 'processing',
      orderType: 'retail',
      totalAmount: 95.00,
      orderedAt: '2024-01-13T09:15:00',
      pickupDate: '2024-01-14',
      pickupTime: null,
      pickupLocation: {
        name: 'Brisbane Flower Hub',
        address: '789 Queen St, Brisbane QLD 4000',
      },
      items: [
        {
          productName: 'Tulip Bunch',
          productImage: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500',
          selectedSize: null,
          quantity: 2,
          unitPrice: 35,
          totalPrice: 70,
        },
      ],
    },
  ];



  useEffect(() => {
    loadOrderData();
  }, []);

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'processing':
        return 'bg-blue-500';
      case 'ready_for_pickup':
        return 'bg-purple-500';
      case 'completed':
        return 'bg-green-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  // Format status text
  const getStatusText = (status) => {
    switch (status) {
      case 'ready_for_pickup':
        return 'Ready for Pickup';
      case 'pending':
        return 'Pending';
      case 'processing':
        return 'Processing';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-center py-20">
          <p className="text-2xl text-gray-500 mb-4">Please login to view your orders</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-center py-20">
          <p className="text-gray-500">Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (orderData.length === 0) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-2xl mb-8">
          <Title text1={'MY'} text2={'ORDERS'} />
        </div>
        <div className="text-center py-20">
          <p className="text-2xl text-gray-500 mb-4">No orders yet</p>
          <button
            onClick={() => navigate('/collection')}
            className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800"
          >
            Start Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-10 border-t">
      <div className="text-2xl mb-8">
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      <div className="space-y-4">
        {orderData.map((order) => (
          <div
            key={order.id}
            className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
          >
            {/* Order Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 pb-4 border-b">
              <div>
                <p className="text-lg font-medium text-gray-900">
                  Order #{order.orderNumber}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Placed on {new Date(order.orderedAt).toLocaleDateString('en-AU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-3 mt-3 md:mt-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${getStatusColor(
                      order.status
                    )}`}
                  ></span>
                  <span className="text-sm font-medium">
                    {getStatusText(order.status)}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-3 mb-4">
              {order.items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 bg-gray-50 p-3 rounded"
                >
                  <img
                    className="w-16 h-16 object-cover rounded"
                    src={item.productImage}
                    alt={item.productName}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.productName}</p>
                    <div className="flex gap-4 items-center mt-1 text-sm text-gray-600">
                      <p>
                        {currency}
                        {item.unitPrice}
                      </p>
                      <p>Qty: {item.quantity}</p>
                      {item.selectedSize && <p>Size: {item.selectedSize}</p>}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      Subtotal: {currency}
                      {item.totalPrice}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <p className="text-gray-500">Pickup Location:</p>
                <p className="font-medium text-gray-900">
                  {order.pickupLocation.name}
                </p>
                <p className="text-gray-600 text-xs mt-1">
                  {order.pickupLocation.address}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Pickup Date & Time:</p>
                <p className="font-medium text-gray-900">
                  {new Date(order.pickupDate).toLocaleDateString('en-AU')}
                  {order.pickupTime && ` at ${order.pickupTime}`}
                </p>
              </div>
            </div>

            {/* Order Total */}
            <div className="flex justify-between items-center pt-4 border-t">
              <p className="text-lg font-bold text-gray-900">
                Total: {currency}
                {Number(order.totalAmount).toFixed(2)}
              </p>
              <button
                onClick={() => navigate(`/order/${order.id}`)}
                className="border border-gray-300 px-6 py-2 text-sm font-medium rounded hover:bg-gray-50 transition-all"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;

// import React, { useContext, useEffect, useState } from 'react'
// import { products } from '../assets/assets'
// import { ShopContxt } from '../context/ShopContext'
// import Title from '../components/Title'
// import axios from 'axios'

// const Orders = () => {

//   const { backendUrl, token, currency } = useContext(ShopContxt)

//   const [orderData, setOrderData] = useState([])

//   const loadOrderData = async () => {
//     try {
//       if (!token) {
//         return null;
//       }

//       const response = await axios.post(backendUrl + '/api/order/user-orders', {}, {headers:{token}})
      
//       if (response.data.success) {
//         let allOrdersItem = []
//         response.data.orders.map((order) => {
//           order.items.map((item) => {
//             item['status'] = order.status
//             item['payment'] = order.payment
//             item['paymentMethod'] = order.paymentMethod
//             item['date'] = order.date

//             allOrdersItem.push(item)
//           })
//         })
//         console.log(allOrdersItem)
//         setOrderData(allOrdersItem.reverse())
        
//       }

//     } catch (error) {
      
//     }
//   }
  
//   useEffect(() => {
//     loadOrderData()
//   }, [token])
  

//   return (
//     <div className='pt-10 border-t'>
//       <div className='text-2xl'>
//         <Title text1={'MY'} text2={'ORDERS'} />
//       </div>

//       <div className=''>
//         {
//           orderData.map((item, index) => (
//             <div key={index} className='py-4 border-t border-b text-gray-700 flex flex-col md:items-center md:flex-row gap-4 md:justify-between'>
//               <div className='flex items-start gap-6 text-sm'>
//                 <img className='w-16 sm:w-20' src={item.image[0]} alt="" />
//                 <div>
//                   <p className='sm:text-base font-medium'>{item.name}</p>
//                   <div className='flex gap-3 items-center mt-2 text-base text-gray-700'>
//                     <p>{currency}{item.price}</p>
//                     <p>Quantity : {item.quantity}</p>
//                     <p>Size : {item.size}</p>
//                   </div>
//                   <p className='mt-2'>Purshase Date <span className='text-gray-400'>{new Date(item.date).toDateString()}</span></p>
//                   <p className='mt-2'>Payment : <span className='text-gray-400'>{item.paymentMethod}</span></p>


//                 </div>
//               </div>

//               <div className='md:w-1/2 flex justify-between'>
//                 <div className='flex item-center gap-2'>
//                   <p className='min-w-2 h-2 rounded-full bg-green-500 mt-2'></p>
//                   <p className='text-sm md:text-base'>{item.status}</p>
//                 </div>
//               </div>

//               <button onClick={loadOrderData} className='border px-4 py-2 text-sm font-medium rounded-sm'>Track Order</button>

//             </div>
//           ))
//         }
//       </div>
//     </div>
//   )
// }

// export default Orders
