import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { selectCartItems, updateQuantity, removeFromCart } from '../store/cartSlice';
import { setProducts as setProductsInStore } from '../store/productsSlice';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';
import CartTotal from '../components/CartTotal';

const backendUrl = 'http://localhost:5000';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cartItems = useSelector(selectCartItems);
  const currency = '$';

  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);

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
        // Also store in Redux for CartTotal component
        dispatch(setProductsInStore(productsArray));
      } catch (error) {
        console.error('Fetch product details error:', error);
        toast.error('Failed to load cart items');
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [cartItems]);


  // Convert cart items object to array for rendering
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

  const cartData = getCartData();

  const handleUpdateQuantity = (productId, size, newQuantity) => {
    if (newQuantity === '' || newQuantity === '0') return;
    
    dispatch(
      updateQuantity({
        productId,
        size,
        quantity: parseInt(newQuantity),
      })
    );
  };

  const handleRemoveItem = (productId, size) => {
    dispatch(
      updateQuantity({
        productId,
        size,
        quantity: 0,
      })
    );
  };

  if (cartData.length === 0) {
    return (
      <div className="border-t pt-10 min-h-[60vh]">
        <div className="text-3xl mb-3">
          <Title text1={'YOUR'} text2={'CART'} />
        </div>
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

  return (
    <div className="border-t pt-10">
      <div className="text-3xl mb-3">
        <Title text1={'YOUR'} text2={'CART'} />
      </div>

      <div>
        {cartData.map((item, index) => {
          const productData = products[item.productId];

          if (!productData) return null;

          // // Get price based on size
          // let price;
          // if (item.size && productData.sizes && productData.sizes.length > 0) {
          //   const sizeData = productData.sizes.find((s) => s.size === item.size);
          //   price = sizeData ? sizeData.retailPrice : productData.retailPrice;
          // } else {
          //   price = productData.retailPrice;
          // }

          // Get price based on size and availability
          let price;
          if (item.size && productData.sizes && productData.sizes.length > 0) {
            const sizeData = productData.sizes.find((s) => s.size === item.size);
            if (sizeData) {
              // Use appropriate price based on availability type
              if (productData.availabilityType === 'retail') {
                price = sizeData.retailPrice;
              } else if (productData.availabilityType === 'wholesale') {
                price = sizeData.wholesalePrice;
              } else {
                // For 'both', default to retail price
                price = sizeData.retailPrice || sizeData.wholesalePrice;
              }
            } else {
              price = productData.retailPrice;
            }
          } else {
            // For products without sizes (stems/bunches)
            if (productData.availabilityType === 'retail') {
              price = productData.retailPrice;
            } else if (productData.availabilityType === 'wholesale') {
              price = productData.wholesalePrice;
            } else {
              price = productData.retailPrice || productData.wholesalePrice;
            }
          }

          return (
            <div
              key={index}
              className="py-4 border-t border-b text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] gap-4 items-center"
            >
              {/* Product Info */}
              <div className="flex items-start gap-6">
                <img
                  className="w-16 sm:w-20 rounded"
                  src={productData.images[0]}
                  alt={productData.name}
                />
                <div>
                  <p className="text-sm sm:text-lg font-medium">
                    {productData.name}
                  </p>
                  <div className="flex gap-5 items-center mt-2">
                    <p className="text-gray-600">
                      {currency}
                      {price}
                    </p>
                    {item.size && (
                      <p className="px-2 sm:px-3 py-1 border bg-slate-50 text-sm">
                        {item.size}
                      </p>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Subtotal: {currency}
                    {(price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Quantity Input */}
              <input
                onChange={(e) =>
                  handleUpdateQuantity(item.productId, item.size, e.target.value)
                }
                className="border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1 text-center"
                type="number"
                min={1}
                value={item.quantity}
              />

              {/* Remove Button */}
              <button
                onClick={() => handleRemoveItem(item.productId, item.size)}
                className="text-red-500 hover:text-red-700 cursor-pointer text-center"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>

      {/* Cart Total */}
      <div className="flex justify-end mt-20">
        <div className="w-full sm:w-[450px]">
          <CartTotal />
          <div className="w-full text-end">
            <button
              onClick={() => navigate('/place-order')}
              className="bg-black text-white text-sm px-8 py-3 my-8 hover:bg-gray-800"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

// import React, { useContext, useEffect, useState } from 'react'
// import { ShopContxt } from '../context/ShopContext'
// import Title from '../components/Title'
// import { assets } from '../assets/assets'
// import CartTotal from '../components/CartTotal'

// const Cart = () => {

//   const { products, currency, cartItems, updateQuantity, navigate } = useContext(ShopContxt)

//   const [cartData, setCartData] = useState([])

//   useEffect(() => {

//     if (products.length > 0) {
//       const tempData = []
//           for (const items in cartItems) {
//             for (const item in cartItems[items]) {
//               if (cartItems[items][item] > 0) {
//                 tempData.push({
//                   _id: items,
//                   size: item,
//                   quantity: cartItems[items][item],
//                 })
//               }
//             }
//           }
//           setCartData(tempData);
//       }

    
    
//   },[cartItems, products])

//   return (
//     <div className='border-t pt-10'>
//       <div className='text-3xl mb-3'>
//         <Title text1={'YOUR'} text2={'CART'} />
//       </div>

//       <div>
//         {
//           cartData.map((item, index) => {

//             const productData = products.find(product => product._id === item._id)

//             // if (!productData) return null;

//             return (
//               <div key={index} className='py-4 border-t border-b text-gray-700 grid grid-clos-[4fr_0.5fr_1fr] sm:grid-cols-[4fr_2fr_0.5fr] gap-4 items-center'>
//                 <div className='flex items-start gap-6'>
//                   <img className='w-16 sm:w-20' src={productData.image[0]} alt="" />
//                   <div>
//                     <p className='text-sm sm:text-lg font-medium'>{productData.name}</p>
//                     <div className='flex gap-5 items-center mt-2'>
//                       <p>{currency}{productData.price}</p>
//                       <p className='px-2 sm:px-3 sm:py-1 border bg-slate-50'>{item.size}</p>
//                     </div>
//                   </div>
//                 </div>
//                 <input onChange={(e) => e.target.value === '' || e.target.value === 0 ? null : updateQuantity(item._id, item.size, Number(e.target.value))} className='border max-w-10 sm:max-w-20 px-1 sm:px-2 py-1' type="number" min={1} defaultValue={item.quantity} />
//                 <img onClick={() => updateQuantity(item._id, item.size, 0)} className='w-4 mr-4 sm:w-5 cursor-pointer' src={assets.bin_icon} alt="" />
//               </div>
//             )
//           })
//         }
//       </div>
//       <div className='flex justify-end mt-20'>
//         <div className='w-full sm:w-[450px]'>
//           <CartTotal /> 
//           <div className='w-full text-end'>
//             <button onClick={() => navigate('/place-order')} className='bg-black text-white text-sm px-8 py-3 my-8'>Checkout</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Cart
