import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../store/cartSlice';
import axios from 'axios';
import { toast } from 'react-toastify';
import { assets } from '../assets/assets';
import RelatedProduct from '../components/RelatedProduct';

const Product = () => {
  const { productId } = useParams();
  const dispatch = useDispatch();
  const [productData, setProductData] = useState(null);
  const [image, setImage] = useState('');
  const [selectedSize, setSelectedSize] = useState(null);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const backendUrl = 'http://localhost:5000';
  const currency = '$';

  const fetchProductData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        backendUrl + `/api/product/single/${productId}`
      );

      if (response.data.success) {
        const product = response.data.product;
        setProductData(product);
        setImage(product.images[0]);

        // Set initial price based on category
        if (product.category === 'bouquet' || product.category === 'arrangement') {
          // For products with sizes, set first size as default
          if (product.sizes && product.sizes.length > 0) {
            setSelectedSize(product.sizes[0]);
            // Use appropriate price based on availability type
            let price = 0;
            if (product.availabilityType === 'retail') {
              price = product.sizes[0].retailPrice || 0;
            } else if (product.availabilityType === 'wholesale') {
              price = product.sizes[0].wholesalePrice || 0;
            } else if (product.availabilityType === 'both') {
              // For 'both', default to retail price
              price = product.sizes[0].retailPrice || product.sizes[0].wholesalePrice || 0;
            } else {
              price = product.sizes[0].retailPrice || product.sizes[0].wholesalePrice || 0;
            }
            setCurrentPrice(Number(price) || 0);
          }
        } else {
          // For stems and bunches, use direct price based on availability
          let price = 0;
          if (product.availabilityType === 'retail') {
            price = product.retailPrice || 0;
          } else if (product.availabilityType === 'wholesale') {
            price = product.wholesalePrice || 0;
          } else if (product.availabilityType === 'both') {
            price = product.retailPrice || product.wholesalePrice || 0;
          } else {
            price = product.retailPrice || product.wholesalePrice || 0;
          }
          setCurrentPrice(Number(price) || 0);
        }
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch product error:', error);
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleSizeChange = (size) => {
    setSelectedSize(size);
    // Update price based on availability type
    let price = 0;
    if (productData.availabilityType === 'retail') {
      price = size.retailPrice || 0;
    } else if (productData.availabilityType === 'wholesale') {
      price = size.wholesalePrice || 0;
    } else if (productData.availabilityType === 'both') {
      price = size.retailPrice || size.wholesalePrice || 0;
    } else {
      price = size.retailPrice || size.wholesalePrice || 0;
    }
    setCurrentPrice(Number(price) || 0);
  };

  const handleAddToCart = () => {
    // Check if size is required but not selected
    if (
      (productData.category === 'bouquet' || productData.category === 'arrangement') &&
      !selectedSize
    ) {
      toast.error('Please select a size');
      return;
    }

    // Check stock
    if (productData.stockQuantity === 0) {
      toast.error('Product is out of stock');
      return;
    }

    // Dispatch add to cart action
    dispatch(
      addToCart({
        productId: productData.id,
        size: selectedSize?.size || null,
        quantity: quantity,
      })
    );

    toast.success(`Added ${quantity} ${productData.name} to cart!`);
  };

  useEffect(() => {
    fetchProductData();
  }, [productId]);

  if (loading) {
    return (
      <div className="border-t-2 pt-10">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product...</p>
          </div>
        </div>
      </div>
    );
  }

  return productData ? (
    <div className="border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100">
      {/* Product Data */}
      <div className="flex flex-col sm:flex-row gap-12">
        {/* Product Images */}
        <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
          {/* Thumbnail Images */}
          <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-auto justify-between sm:justify-normal sm:w-[18.7%] w-full">
            {productData.images.map((item, index) => (
              <img
                key={index}
                onClick={() => setImage(item)}
                className={`w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer border-2 ${
                  image === item ? 'border-gray-500' : 'border-gray-200'
                }`}
                src={item}
                alt={`${productData.name} view ${index + 1}`}
              />
            ))}
          </div>
          {/* Main Image */}
          <div className="w-full sm:w-[80%]">
            <img
              className="w-full h-auto"
              src={image}
              alt={productData.name}
            />
          </div>
        </div>

        {/* Product Details */}
        <div className="flex-1">
          <h1 className="font-medium text-2xl mt-2">{productData.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2">
            <img src={assets.quality_icon} alt="star" className="w-3 h-3" />
            <img src={assets.quality_icon} alt="star" className="w-3 h-3" />
            <img src={assets.quality_icon} alt="star" className="w-3 h-3" />
            <img src={assets.quality_icon} alt="star" className="w-3 h-3" />
            <img src={assets.quality_icon} alt="star" className="w-3 h-3 opacity-40" />
            <p className="pl-2 text-sm text-gray-600">(45 reviews)</p>
          </div>

          {/* Price */}
          <p className="mt-5 text-3xl font-medium text-gray-800">
            {currency}
            {currentPrice ? currentPrice.toFixed(2) : '0.00'}
          </p>

          {/* Description */}
          <p className="mt-5 text-gray-500 md:w-4/5 leading-relaxed">
            {productData.description}
          </p>

          {/* Flower Type & Category */}
          <div className="flex gap-4 mt-4">
            <div className="text-sm">
              <span className="text-gray-500">Type:</span>
              <span className="ml-2 font-medium">{productData.flowerType}</span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">Category:</span>
              <span className="ml-2 font-medium capitalize">
                {productData.category}
              </span>
            </div>
          </div>

          {/* Size Selection - Only for Bouquet and Arrangement */}
          {(productData.category === 'bouquet' ||
            productData.category === 'arrangement') &&
            productData.sizes &&
            productData.sizes.length > 0 && (
              <div className="flex flex-col gap-4 my-8">
                <p className="font-medium">Select Size</p>
                <div className="flex gap-3">
                  {productData.sizes.map((size, index) => {
                    // Determine which price to display based on availability type
                    const displayPrice = productData.availabilityType === 'retail'
                      ? size.retailPrice
                      : productData.availabilityType === 'wholesale'
                      ? size.wholesalePrice
                      : size.retailPrice || size.wholesalePrice;

                    return (
                      <button
                        key={index}
                        onClick={() => handleSizeChange(size)}
                        className={`border-2 py-3 px-6 bg-gray-50 transition-all ${
                          selectedSize?.size === size.size
                            ? 'border-black bg-gray-100'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-sm font-medium">{size.size}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          ${displayPrice ? displayPrice.toFixed(2) : '0.00'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}


          {/* //Size Selection - Only for Bouquet and Arrangement
          {(productData.category === 'bouquet' ||
            productData.category === 'arrangement') &&
            productData.sizes &&
            productData.sizes.length > 0 && (
              <div className="flex flex-col gap-4 my-8">
                <p className="font-medium">Select Size</p>
                <div className="flex gap-3">
                  {productData.sizes.map((size, index) => (
                    <button
                      key={index}
                      onClick={() => handleSizeChange(size)}
                      className={`border-2 py-3 px-6 bg-gray-50 transition-all ${
                        selectedSize?.size === size.size
                          ? 'border-black bg-gray-100'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="text-sm font-medium">{size.size}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        ${size.retailPrice}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )} */}

          {/* Quantity Selector */}
          <div className="flex flex-col gap-4 my-6">
            <p className="font-medium">Quantity</p>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="border border-gray-300 px-4 py-2 hover:bg-gray-100"
              >
                -
              </button>
              <span className="text-lg font-medium w-12 text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="border border-gray-300 px-4 py-2 hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* Stock Status */}
          {productData.stockQuantity > 0 ? (
            <p className="text-sm text-green-600 mb-4">
              ✓ In Stock ({productData.stockQuantity} available)
            </p>
          ) : (
            <p className="text-sm text-red-600 mb-4">✗ Out of Stock</p>
          )}


          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            disabled={productData.stockQuantity === 0}
            className={`px-8 py-3 text-sm font-medium transition-all ${
              productData.stockQuantity === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-black text-white hover:bg-gray-800 active:bg-gray-700'
            }`}
          >
            {productData.stockQuantity === 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
          </button>

          <hr className="mt-8 sm:w-4/5" />

          {/* Product Info */}
          <div className="text-sm text-gray-500 mt-5 flex flex-col gap-2">
            <p className="flex items-center gap-2">
              <img src={assets.quality_icon} alt="" className="w-4 h-4" />
              100% Fresh & Quality Guaranteed
            </p>
            <p className="flex items-center gap-2">
              <img src={assets.exchange_icon} alt="" className="w-4 h-4" />
              Easy Return and Exchange Policy Within 7 Days
            </p>
            <p className="flex items-center gap-2">
              <img src={assets.support_icon} alt="" className="w-4 h-4" />
              24/7 Customer Support Available
            </p>
          </div>

          {/* Availability Badge */}
          <div className="mt-6">
            <span
              className={`inline-block px-3 py-1 text-xs font-medium rounded ${
                productData.availabilityType === 'retail'
                  ? 'bg-blue-100 text-blue-600'
                  : productData.availabilityType === 'wholesale'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-purple-100 text-purple-600'
              }`}
            >
              Available for:{' '}
              {productData.availabilityType === 'both'
                ? 'Retail & Wholesale'
                : productData.availabilityType.charAt(0).toUpperCase() +
                  productData.availabilityType.slice(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Product Description and Care Instructions */}
      <div className="mt-20">
        <div className="flex border-b">
          <button className="border-b-2 border-black px-5 py-3 text-sm font-medium">
            Description
          </button>
          <button className="px-5 py-3 text-sm text-gray-500">
            Care Instructions
          </button>
          <button className="px-5 py-3 text-sm text-gray-500">
            Reviews (45)
          </button>
        </div>
        <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-600 leading-relaxed">
          <p>
            Our {productData.name.toLowerCase()} features the finest quality{' '}
            {productData.flowerType.toLowerCase()} flowers, carefully selected
            and arranged by our expert florists. Each bloom is hand-picked at
            peak freshness to ensure maximum beauty and longevity.
          </p>
          <p>
            Perfect for any occasion, whether it's a birthday, anniversary,
            wedding, or just to brighten someone's day. Our flowers are sourced
            from trusted local and international growers who share our
            commitment to quality and sustainability.
          </p>
          <p className="font-medium mt-2">Care Instructions:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Cut stems at a 45-degree angle before placing in water</li>
            <li>Change water every 2-3 days</li>
            <li>Keep away from direct sunlight and heat sources</li>
            <li>Remove any leaves that fall below the water line</li>
            <li>Add flower food to extend the life of your blooms</li>
          </ul>
        </div>
      </div>

      {/* Related Products */}
      <RelatedProduct
        category={productData.category}
        currentProductId={productData.id}
      />
    </div>
  ) : (
    <div className="opacity-0">Loading...</div>
  );
};

export default Product;

// import React, { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import { data as dummyProducts } from '../data/data';
// import { assets } from '../assets/assets';
// import RelatedProduct from '../components/RelatedProduct';

// const Product = () => {
//   const { productId } = useParams();
//   const [productData, setProductData] = useState(null);
//   const [image, setImage] = useState('');
//   const [selectedSize, setSelectedSize] = useState(null);
//   const [currentPrice, setCurrentPrice] = useState(0);
//   const [quantity, setQuantity] = useState(1);

//   const currency = '$';

//   const fetchProductData = () => {
//     const product = dummyProducts.find((item) => item._id === productId);
//     if (product) {
//       setProductData(product);
//       setImage(product.images[0]);

//       // Set initial price based on category
//       if (product.category === 'bouquet' || product.category === 'arrangement') {
//         // For products with sizes, set first size as default
//         if (product.sizes && product.sizes.length > 0) {
//           setSelectedSize(product.sizes[0]);
//           setCurrentPrice(product.sizes[0].retailPrice);
//         }
//       } else {
//         // For stems and bunches, use direct price
//         setCurrentPrice(product.retailPrice);
//       }
//     }
//   };

//   const handleSizeChange = (size) => {
//     setSelectedSize(size);
//     setCurrentPrice(size.retailPrice);
//   };

//   const handleAddToCart = () => {
//     // Check if size is required but not selected
//     if (
//       (productData.category === 'bouquet' || productData.category === 'arrangement') &&
//       !selectedSize
//     ) {
//       alert('Please select a size');
//       return;
//     }

//     // Add to cart logic here
//     console.log('Adding to cart:', {
//       productId: productData._id,
//       productName: productData.name,
//       size: selectedSize?.size || null,
//       price: currentPrice,
//       quantity: quantity,
//     });

//     alert('Added to cart!');
//   };

//   useEffect(() => {
//     fetchProductData();
//   }, [productId]);

//   return productData ? (
//     <div className="border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100">
//       {/* Product Data */}
//       <div className="flex flex-col sm:flex-row gap-12">
//         {/* Product Images */}
//         <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
//           {/* Thumbnail Images */}
//           <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-auto justify-between sm:justify-normal sm:w-[18.7%] w-full">
//             {productData.images.map((item, index) => (
//               <img
//                 key={index}
//                 onClick={() => setImage(item)}
//                 className={`w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer border-2 ${
//                   image === item ? 'border-gray-500' : 'border-gray-200'
//                 }`}
//                 src={item}
//                 alt={`${productData.name} view ${index + 1}`}
//               />
//             ))}
//           </div>
//           {/* Main Image */}
//           <div className="w-full sm:w-[80%] ">
//             <img
//               className="w-full h-auto max-h-[450px]"
//               src={image}
//               alt={productData.name}
//             />
//           </div>
//         </div>

//         {/* Product Details */}
//         <div className="flex-1">
//           <h1 className="font-medium text-2xl mt-2">{productData.name}</h1>

//           {/* Rating */}
//           <div className="flex items-center gap-1 mt-2">
//             <img src={assets.star_icon} alt="star" className="w-3 h-3" />
//             <img src={assets.star_icon} alt="star" className="w-3 h-3" />
//             <img src={assets.star_icon} alt="star" className="w-3 h-3" />
//             <img src={assets.star_icon} alt="star" className="w-3 h-3" />
//             <img src={assets.star_dull_icon} alt="star" className="w-3 h-3 opacity-40" />
//             <p className="pl-2 text-sm text-gray-600">(45 reviews)</p>
//           </div>

//           {/* Price */}
//           <p className="mt-5 text-3xl font-medium text-gray-800">
//             {currency}
//             {currentPrice.toFixed(2)}
//           </p>

//           {/* Description */}
//           <p className="mt-5 text-gray-500 md:w-4/5 leading-relaxed">
//             {productData.description}
//           </p>

//           {/* Flower Type & Category */}
//           <div className="flex gap-4 mt-4">
//             <div className="text-sm">
//               <span className="text-gray-500">Type:</span>
//               <span className="ml-2 font-medium">{productData.flowerType}</span>
//             </div>
//             <div className="text-sm">
//               <span className="text-gray-500">Category:</span>
//               <span className="ml-2 font-medium capitalize">
//                 {productData.category}
//               </span>
//             </div>
//           </div>

//           {/* Size Selection - Only for Bouquet and Arrangement */}
//           {(productData.category === 'bouquet' ||
//             productData.category === 'arrangement') &&
//             productData.sizes &&
//             productData.sizes.length > 0 && (
//               <div className="flex flex-col gap-4 my-8">
//                 <p className="font-medium">Select Size</p>
//                 <div className="flex gap-3">
//                   {productData.sizes.map((size, index) => (
//                     <button
//                       key={index}
//                       onClick={() => handleSizeChange(size)}
//                       className={`border-2 py-3 px-6 bg-gray-50 transition-all ${
//                         selectedSize?.size === size.size
//                           ? 'border-black bg-gray-100'
//                           : 'border-gray-300 hover:border-gray-400'
//                       }`}
//                     >
//                       <div className="text-sm font-medium">{size.size}</div>
//                       <div className="text-xs text-gray-500 mt-1">
//                         ${size.retailPrice}
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               </div>
//             )}

//           {/* Quantity Selector */}
//           <div className="flex flex-col gap-4 my-6">
//             <p className="font-medium">Quantity</p>
//             <div className="flex items-center gap-4">
//               <button
//                 onClick={() => setQuantity(Math.max(1, quantity - 1))}
//                 className="border border-gray-300 px-4 py-2 hover:bg-gray-100"
//               >
//                 -
//               </button>
//               <span className="text-lg font-medium w-12 text-center">
//                 {quantity}
//               </span>
//               <button
//                 onClick={() => setQuantity(quantity + 1)}
//                 className="border border-gray-300 px-4 py-2 hover:bg-gray-100"
//               >
//                 +
//               </button>
//             </div>
//           </div>

//           {/* Stock Status */}
//           {productData.stockQuantity > 0 ? (
//             <p className="text-sm text-green-600 mb-4">
//               ✓ In Stock ({productData.stockQuantity} available)
//             </p>
//           ) : (
//             <p className="text-sm text-red-600 mb-4">✗ Out of Stock</p>
//           )}

//           {/* Add to Cart Button */}
//           <button
//             onClick={handleAddToCart}
//             disabled={productData.stockQuantity === 0}
//             className={`px-8 py-3 text-sm font-medium transition-all ${
//               productData.stockQuantity === 0
//                 ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
//                 : 'bg-black text-white hover:bg-gray-800 active:bg-gray-700'
//             }`}
//           >
//             {productData.stockQuantity === 0 ? 'OUT OF STOCK' : 'ADD TO CART'}
//           </button>

//           <hr className="mt-8 sm:w-4/5" />

//           {/* Product Info */}
//           <div className="text-sm text-gray-500 mt-5 flex flex-col gap-2">
//             <p className="flex items-center gap-2">
//               <img src={assets.quality_icon} alt="" className="w-4 h-4" />
//               100% Fresh & Quality Guaranteed
//             </p>
//             <p className="flex items-center gap-2">
//               <img src={assets.exchange_icon} alt="" className="w-4 h-4" />
//               Easy Return and Exchange Policy Within 7 Days
//             </p>
//             <p className="flex items-center gap-2">
//               <img src={assets.support_icon} alt="" className="w-4 h-4" />
//               24/7 Customer Support Available
//             </p>
//           </div>

//           {/* Availability Badge */}
//           <div className="mt-6">
//             <span
//               className={`inline-block px-3 py-1 text-xs font-medium rounded ${
//                 productData.availabilityType === 'retail'
//                   ? 'bg-blue-100 text-blue-600'
//                   : productData.availabilityType === 'wholesale'
//                   ? 'bg-green-100 text-green-600'
//                   : 'bg-purple-100 text-purple-600'
//               }`}
//             >
//               Available for:{' '}
//               {productData.availabilityType === 'both'
//                 ? 'Retail & Wholesale'
//                 : productData.availabilityType.charAt(0).toUpperCase() +
//                   productData.availabilityType.slice(1)}
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Product Description and Care Instructions */}
//       <div className="mt-20">
//         <div className="flex border-b">
//           <button className="border-b-2 border-black px-5 py-3 text-sm font-medium">
//             Description
//           </button>
//           <button className="px-5 py-3 text-sm text-gray-500">
//             Care Instructions
//           </button>
//           <button className="px-5 py-3 text-sm text-gray-500">
//             Reviews (45)
//           </button>
//         </div>
//         <div className="flex flex-col gap-4 border px-6 py-6 text-sm text-gray-600 leading-relaxed">
//           <p>
//             Our {productData.name.toLowerCase()} features the finest quality{' '}
//             {productData.flowerType.toLowerCase()} flowers, carefully selected
//             and arranged by our expert florists. Each bloom is hand-picked at
//             peak freshness to ensure maximum beauty and longevity.
//           </p>
//           <p>
//             Perfect for any occasion, whether it's a birthday, anniversary,
//             wedding, or just to brighten someone's day. Our flowers are sourced
//             from trusted local and international growers who share our
//             commitment to quality and sustainability.
//           </p>
//           <p className="font-medium mt-2">Care Instructions:</p>
//           <ul className="list-disc list-inside space-y-1">
//             <li>Cut stems at a 45-degree angle before placing in water</li>
//             <li>Change water every 2-3 days</li>
//             <li>Keep away from direct sunlight and heat sources</li>
//             <li>Remove any leaves that fall below the water line</li>
//             <li>Add flower food to extend the life of your blooms</li>
//           </ul>
//         </div>
//       </div>

//       {/* Related Products */}
//       <RelatedProduct
//         category={productData.category}
//         currentProductId={productData._id}
//       />
//     </div>
//   ) : (
//     <div className="opacity-0">Loading...</div>
//   );
// };

// export default Product;