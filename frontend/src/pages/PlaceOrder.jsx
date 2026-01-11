import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCartItems, clearCart } from '../store/cartSlice';
import { setProducts as setProductsInStore } from '../store/productsSlice';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';
import CartTotal from '../components/CartTotal';

const backendUrl = 'http://localhost:5000';

const PlaceOrder = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const [method, setMethod] = useState('cod');
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [pickupLocations, setPickupLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(true);

  // Check if user is logged in (you can replace this with actual auth check)
  const isLoggedIn = !!localStorage.getItem('token');
  const userId = localStorage.getItem('userId'); // Assuming you store userId

  // Fetch pickup locations from backend
  useEffect(() => {
    const fetchPickupLocations = async () => {
      try {
        setLoadingLocations(true);
        const response = await axios.get(`${backendUrl}/api/pickup-location/list`);

        if (response.data.success) {
          setPickupLocations(response.data.locations);
        }
      } catch (error) {
        console.error('Fetch pickup locations error:', error);
        toast.error('Failed to load pickup locations');
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchPickupLocations();
  }, []);

  // Fetch product details for all items in cart
  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        const cartData = getCartData();

        if (cartData.length === 0) {
          setLoading(false);
          return;
        }

        // Get unique product IDs
        const productIds = [...new Set(cartData.map(item => item.productId))];

        // Fetch all products
        const productPromises = productIds.map(id =>
          axios.get(`${backendUrl}/api/product/single/${id}`)
        );

        const responses = await Promise.all(productPromises);

        const productsData = {};
        const productsArray = [];
        responses.forEach(response => {
          if (response.data.success) {
            const product = response.data.product;
            productsData[product.id] = product;
            productsArray.push(product);
          }
        });

        setProducts(productsData);
        dispatch(setProductsInStore(productsArray));
      } catch (error) {
        console.error('Fetch product details error:', error);
        toast.error('Failed to load cart items');
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [cartItems, dispatch]);

  // Form data for delivery/pickup information
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    pickupLocationId: '',
    pickupDate: '',
    pickupTime: '',
    deliveryNotes: '',
  });

  // Handle input changes
  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setFormData((data) => ({ ...data, [name]: value }));
  };

  // Convert cart items object to array
  const getCartData = () => {
    const cartData = [];

    for (const productId in cartItems) {
      for (const size in cartItems[productId]) {
        const quantity = cartItems[productId][size];
        if (quantity > 0) {
          cartData.push({
            productId,
            size: size === 'no-size' ? null : size,
            quantity,
          });
        }
      }
    }

    return cartData;
  };

  // Convert cart items to order format
  const getOrderItems = () => {
    const orderItems = [];

    for (const productId in cartItems) {
      for (const size in cartItems[productId]) {
        const quantity = cartItems[productId][size];
        if (quantity > 0) {
          const product = products[productId];
          if (product) {
            // Get price based on size
            let price;
            let selectedSize = size === 'no-size' ? null : size;

            if (selectedSize && product.sizes && product.sizes.length > 0) {
              const sizeData = product.sizes.find((s) => s.size === selectedSize);
              if (sizeData) {
                // Use appropriate price based on availability type
                if (product.availabilityType === 'retail') {
                  price = sizeData.retailPrice;
                } else if (product.availabilityType === 'wholesale') {
                  price = sizeData.wholesalePrice;
                } else {
                  price = sizeData.retailPrice || sizeData.wholesalePrice;
                }
              } else {
                price = product.retailPrice;
              }
            } else {
              // For products without sizes
              if (product.availabilityType === 'retail') {
                price = product.retailPrice;
              } else if (product.availabilityType === 'wholesale') {
                price = product.wholesalePrice;
              } else {
                price = product.retailPrice || product.wholesalePrice;
              }
            }

            orderItems.push({
              productId: product.id,
              productName: product.name,
              productImage: product.images[0],
              selectedSize: selectedSize,
              unitPrice: price,
              quantity: quantity,
              totalPrice: price * quantity,
            });
          }
        }
      }
    }

    return orderItems;
  };

  // Handle form submission
  const onSubmitHandler = async (event) => {
    event.preventDefault();

    // Validate form
    if (!formData.pickupLocationId) {
      toast.error('Please select a pickup location');
      return;
    }

    if (!formData.pickupDate) {
      toast.error('Please select a pickup date');
      return;
    }

    const orderItems = getOrderItems();

    if (orderItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    // Calculate totals
    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const deliveryFee = 10;
    const gstAmount = (subtotal * 0.1).toFixed(2); // 10% GST
    const totalAmount = subtotal + deliveryFee + parseFloat(gstAmount);

    // Prepare order data
    const orderData = {
      userId: isLoggedIn ? userId : null,
      orderType: 'retail', // or 'wholesale' based on user type
      items: orderItems,
      pickupLocationId: formData.pickupLocationId,
      pickupDate: formData.pickupDate,
      pickupTime: formData.pickupTime || null,
      deliveryNotes: formData.deliveryNotes,
      totalAmount: totalAmount.toFixed(2),
      gstAmount: gstAmount,
      discountAmount: 0,
      isGuestOrder: !isLoggedIn,
      guestEmail: !isLoggedIn ? formData.email : null,
      guestName: !isLoggedIn ? `${formData.firstName} ${formData.lastName}` : null,
      paymentMethod: method,
    };

    console.log('Order Data:', orderData);

    // TODO: Send to backend
    try {

      const token = localStorage.getItem('token');

      // Prepare the request data matching backend expectations
      const requestData = {
        items: orderData.items.map(item => ({
          productId: item.productId,
          selectedSize: item.selectedSize,
          quantity: item.quantity
        })),
        orderType: localStorage.getItem('userType') || 'retail',
        pickupLocationId: orderData.pickupLocationId,
        pickupDate: orderData.pickupDate,
        pickupTime: orderData.pickupTime,
        deliveryNotes: orderData.deliveryNotes,
        stripePaymentIntentId: method === 'stripe' ? 'pi_dummy' : null, // Replace with actual Stripe payment intent
      };

      // Add guest user details if not logged in
      if (!isLoggedIn) {
        requestData.guestName = `${formData.firstName} ${formData.lastName}`;
        requestData.guestEmail = formData.email;
        requestData.guestPhone = formData.phone;
      }

      const response = await axios.post(`${backendUrl}/api/order/create`, requestData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (response.data.success) {
        toast.success('Order placed successfully!');
        dispatch(clearCart());

        // Store order number for guest users
        if (!isLoggedIn && response.data.order) {
          // Show order confirmation with order number
          toast.success(`Your order number is: ${response.data.order.orderNumber}. Please save this for your records.`);
        }

        // Redirect based on login status
        if (isLoggedIn) {
          navigate('/orders');
        } else {
          // Redirect guest users to home or a thank you page
          navigate('/');
        }

      // const response = await axios.post(`${backendUrl}/api/order/create`, orderData)
      // if (response.data.success) {
      //   dispatch(clearCart())
      //   if (method === 'cod') {
      //     navigate('/orders')
      //   } else {
      //     // Handle Stripe payment
      //   }
      // }

      // Redirect based on payment method
      
      } else {
        toast.error(response.data.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('Order placement error:', error);
toast.error(error.response?.data?.message || 'Failed to place order. Please try again.');    }
  };

  // Check if cart is empty - properly check for items with quantity > 0
  const cartData = getCartData();
  if (cartData.length === 0) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-center py-20">
          <p className="text-2xl text-gray-500 mb-4">Your cart is empty</p>
          <button
            onClick={() => navigate('/collection')}
            className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  // Show loading state while fetching products or locations
  if (loading || loadingLocations) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-center py-20">
          <p className="text-xl text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
    >
      {/* Left Side - Form */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={'PICKUP'} text2={'INFORMATION'} />
        </div>

        {/* Personal Information (required for guest users) */}
        {!isLoggedIn && (
          <>
            <div className="flex gap-3">
              <input
                required
                onChange={onChangeHandler}
                name="firstName"
                value={formData.firstName}
                className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
                placeholder="First Name"
                type="text"
              />
              <input
                required
                onChange={onChangeHandler}
                name="lastName"
                value={formData.lastName}
                className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
                placeholder="Last Name"
                type="text"
              />
            </div>
            <input
              required
              onChange={onChangeHandler}
              name="email"
              value={formData.email}
              className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
              placeholder="Email"
              type="email"
            />
            <input
              required
              onChange={onChangeHandler}
              name="phone"
              value={formData.phone}
              className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
              placeholder="Phone Number"
              type="tel"
            />
          </>
        )}

        {/* Pickup Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Pickup Location *
          </label>
          <select
            required
            onChange={onChangeHandler}
            name="pickupLocationId"
            value={formData.pickupLocationId}
            className="border border-gray-300 rounded py-2 px-3.5 w-full"
            disabled={loadingLocations}
          >
            <option value="">
              {loadingLocations ? 'Loading locations...' : 'Choose a pickup location'}
            </option>
            {pickupLocations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name} - {location.streetAddress}, {location.suburb}, {location.state} {location.postcode}
              </option>
            ))}
          </select>
          {pickupLocations.length === 0 && !loadingLocations && (
            <p className="text-sm text-red-500 mt-1">No pickup locations available</p>
          )}
        </div>

        {/* Pickup Date and Time */}
        <div className="flex gap-3">
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pickup Date *
            </label>
            <input
              required
              onChange={onChangeHandler}
              name="pickupDate"
              value={formData.pickupDate}
              className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
              type="date"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Time
            </label>
            <input
              onChange={onChangeHandler}
              name="pickupTime"
              value={formData.pickupTime}
              className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
              type="time"
            />
          </div>
        </div>

        {/* Delivery Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Special Instructions (Optional)
          </label>
          <textarea
            onChange={onChangeHandler}
            name="deliveryNotes"
            value={formData.deliveryNotes}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            placeholder="Any special requests or instructions..."
            rows="3"
          />
        </div>
      </div>

      {/* Right Side - Order Summary */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
        </div>

        <div className="mt-12">
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          
          {/* Payment Method Options */}
          <div className="flex gap-3 flex-col lg:flex-row mt-4">
            <div
              onClick={() => setMethod('stripe')}
              className={`flex items-center gap-3 border-2 p-3 px-4 cursor-pointer rounded transition-all ${
                method === 'stripe' ? 'border-green-500 bg-green-50' : 'border-gray-300'
              }`}
            >
              <p
                className={`min-w-3.5 h-3.5 border-2 rounded-full ${
                  method === 'stripe' ? 'bg-green-500 border-green-500' : 'border-gray-400'
                }`}
              ></p>
              <p className="text-sm font-medium">Stripe</p>
            </div>

            <div
              onClick={() => setMethod('cod')}
              className={`flex items-center gap-3 border-2 p-3 px-4 cursor-pointer rounded transition-all ${
                method === 'cod' ? 'border-green-500 bg-green-50' : 'border-gray-300'
              }`}
            >
              <p
                className={`min-w-3.5 h-3.5 border-2 rounded-full ${
                  method === 'cod' ? 'bg-green-500 border-green-500' : 'border-gray-400'
                }`}
              ></p>
              <p className="text-sm font-medium">Cash on Pickup</p>
            </div>
          </div>

          <div className="w-full text-end mt-8">
            <button
              type="submit"
              className="bg-black text-white px-16 py-3 text-sm hover:bg-gray-800 transition-all"
            >
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;

// import React, { useContext, useState } from 'react'
// import Title from '../components/Title'
// import CartTotal from '../components/CartTotal'
// import { assets } from '../assets/assets'
// import { ShopContxt } from '../context/ShopContext'
// import axios from 'axios'
// import { toast } from 'react-toastify'

// const PlaceOrder = () => {

//   const [method, setMethod] = useState('cod')
//   const { navigate, backendUrl, token, cartItems,
//     setCartItems, getCartAmount, delivery_fee, products } = useContext(ShopContxt)

//   const [formData, setFormData] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     street: '',
//     city: '',
//     state: '',
//     zipcode: '',
//     country: '',
//     phone: ''
//   })

//   const onChangeHandler = (event) => {

//     const name = event.target.name
//     const value = event.target.value

//     setFormData(data => ({ ...data, [name]: value }))

//   }

//   const onSubmitHandler = async (event) => {
//     event.preventDefault()

//     try {

//       let orderItems = []

//       for (const items in cartItems) {
//         for (const item in cartItems[items]) {
//           if (cartItems[items][item] > 0) {
//             const itemInfo = structuredClone(products.find(product => product._id === items))
//             if (itemInfo) {
//               itemInfo.size = item
//               itemInfo.quantity = cartItems[items][item]
//               orderItems.push(itemInfo)
//             }
//           }
//         }
//       }

//       let orderData = {
//         address: formData,
//         // address: `${formData.street}, ${formData.city}, ${formData.state}, ${formData.zipcode}, ${formData.country}`,
//         items: orderItems,
//         amount: getCartAmount() + delivery_fee
//       }

//       switch (method) {
//         //API calls for cOD
//         case 'cod':
//           const response = await axios.post(backendUrl + '/api/order/place', orderData, {headers:{token}})
//           if (response.data.success) {
//             setCartItems({})
//             navigate('/orders')
//           } else {
//             toast.error(response.data.message)
//           }
//           break;
      
//         default:
//           break;
//       }

//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }

//   }



//   return (
//     <form onSubmit={onSubmitHandler} className='flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t'>
//       {/* Left Side */}
//       <div className='flex flex-col gap-4 w-full sm:max-w-[480px]'>
//         <div className='text-xl sm:text-2xl my-3'>
//           <Title text1={'DELIVERY'} text2={'INOFRMATION'} />
//         </div>
//         <div className='flex gap-3'>
//           <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='First Name' type="text" />
//           <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Last Name' type="text" />
//         </div>
//         <input required onChange={onChangeHandler} name='email' value={formData.email} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Email' type="email" />
//         <input required onChange={onChangeHandler} name='street' value={formData.street} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Street' type="text" />
//         <div className='flex gap-3'>
//           <input required onChange={onChangeHandler} name='city' value={formData.city} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='City' type="text" />
//           <input required onChange={onChangeHandler} name='state' value={formData.state} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='State' type="text" />
//         </div>
//         <div className='flex gap-3'>
//           <input required onChange={onChangeHandler} name='zipcode' value={formData.zipcode} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Zip-Code' type="Number" />
//           <input required onChange={onChangeHandler} name='country' value={formData.country} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Country' type="text" />
//         </div>
//         <input required onChange={onChangeHandler} name='phone' value={formData.phone} className='border border-gray-300 rounded py-1.5 px-3.5 w-full' placeholder='Phone Number' type="number" />
//       </div>

//       {/* Right Side */}
//       <div className='mt-8'>
//         <div className='mt-8 min-w-80'>
//           <CartTotal />
//         </div>

//         <div className='mt-12'>
//           <Title text1={'PAYMENT'} text2={'METHOD'} />
//           {/* Payment Method Options */}
//           <div className='flex gap-3 flex-col lg:flex-row'>
//             <div onClick={() => setMethod('stripe')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
//               <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
//               <img className='h-5 mx-4' src={assets.stripe_logo} alt="" />
//             </div>
//             <div onClick={() => setMethod('razorpay')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
//               <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'razorpay' ? 'bg-green-400' : ''}`}></p>
//               <img className='h-5 mx-4' src={assets.razorpay_logo} alt="" />
//             </div>
//             <div onClick={() => setMethod('cod')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer'>
//               <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
//               <p className='text-gray-500 text-sm font-medium mx-4'>CASH ON DELIVERY</p>
//             </div>
//           </div>

//           <div className='w-full text-end mt-8'>
//             <button type='submit' className='bg-black text-white px-16 py-3 text-sm'>PLACE ORDER</button>
//           </div>

//         </div>

//       </div>
//     </form>
//   )
// }

// export default PlaceOrder
