import React, { useState } from 'react';
import { assets } from '../assets/assets';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';

const Add = () => {
  // Image states
  const [image1, setImage1] = useState(false);
  const [image2, setImage2] = useState(false);
  const [image3, setImage3] = useState(false);
  const [image4, setImage4] = useState(false);

  // Basic product info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [flowerType, setFlowerType] = useState('Rose');
  const [category, setCategory] = useState('bouquet');
  const [availabilityType, setAvailabilityType] = useState('both');
  const [bestseller, setBestseller] = useState(false);
  const [stockQuantity, setStockQuantity] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  // Pricing (for stems and bunches)
  const [retailPrice, setRetailPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');

  // Sizes (for bouquet and arrangement)
  const [sizes, setSizes] = useState([
    { size: 'Small', retailPrice: '', wholesalePrice: '', stock: '' },
    { size: 'Medium', retailPrice: '', wholesalePrice: '', stock: '' },
    { size: 'Large', retailPrice: '', wholesalePrice: '', stock: '' },
  ]);

  // Wholesale pickup slots
  const [pickupSlots, setPickupSlots] = useState([
    { date: '', startTime: '', endTime: '' },
  ]);

  // Flower types dropdown options
  const flowerTypes = [
    'Rose',
    'Tulip',
    'Lily',
    'Sunflower',
    'Orchid',
    'Daisy',
    'Carnation',
    'Peony',
    'Hydrangea',
    'Chrysanthemum',
    'Mixed',
  ];

  // Handle size price/stock change
  const handleSizeChange = (index, field, value) => {
    const newSizes = [...sizes];
    newSizes[index][field] = value;
    setSizes(newSizes);
  };

  // Add pickup slot
  const addPickupSlot = () => {
    setPickupSlots([...pickupSlots, { date: '', startTime: '', endTime: '' }]);
  };

  // Remove pickup slot
  const removePickupSlot = (index) => {
    const newSlots = pickupSlots.filter((_, i) => i !== index);
    setPickupSlots(newSlots);
  };

  // Handle pickup slot change
  const handlePickupSlotChange = (index, field, value) => {
    const newSlots = [...pickupSlots];
    newSlots[index][field] = value;
    setPickupSlots(newSlots);
  };

  // Check if product has sizes
  const hasSizes = category === 'bouquet' || category === 'arrangement';

  // Check if wholesale pickup slots should be shown
  const showPickupSlots =
    availabilityType === 'wholesale' || availabilityType === 'both';

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      // Basic info
      formData.append('name', name);
      formData.append('description', description);
      formData.append('flowerType', flowerType);
      formData.append('category', category);
      formData.append('availabilityType', availabilityType);
      formData.append('bestseller', bestseller);
      if (expirationDate) {
        formData.append('expirationDate', expirationDate);
      }

      // Images
      image1 && formData.append('image1', image1);
      image2 && formData.append('image2', image2);
      image3 && formData.append('image3', image3);
      image4 && formData.append('image4', image4);

      if (hasSizes) {
        // For bouquet/arrangement - send sizes with prices and stock
        const sizesData = sizes
          .filter((size) => {
            // Only include sizes with at least one price filled
            if (availabilityType === 'retail') {
              return size.retailPrice;
            } else if (availabilityType === 'wholesale') {
              return size.wholesalePrice;
            } else {
              return size.retailPrice || size.wholesalePrice;
            }
          })
          .map((size) => ({
            size: size.size,
            ...(availabilityType === 'retail' || availabilityType === 'both'
              ? { retailPrice: parseFloat(size.retailPrice) || 0 }
              : {}),
            ...(availabilityType === 'wholesale' || availabilityType === 'both'
              ? { wholesalePrice: parseFloat(size.wholesalePrice) || 0 }
              : {}),
            stock: parseInt(size.stock) || 0,
          }));

        formData.append('sizes', JSON.stringify(sizesData));
        formData.append('stockQuantity', sizesData.reduce((sum, s) => sum + s.stock, 0));
      } else {
        // For stems/bunches - send direct prices
        if (availabilityType === 'retail' || availabilityType === 'both') {
          formData.append('retailPrice', retailPrice);
        }
        if (availabilityType === 'wholesale' || availabilityType === 'both') {
          formData.append('wholesalePrice', wholesalePrice);
        }
        formData.append('stockQuantity', stockQuantity);
      }

      // Wholesale pickup slots
      if (showPickupSlots) {
        const validSlots = pickupSlots
          .filter((slot) => slot.date && slot.startTime && slot.endTime)
          .map((slot) => ({
            date: slot.date,
            time: `${slot.startTime}-${slot.endTime}`,
            maxOrders: 10,
            bookedOrders: 0
          }));
        if (validSlots.length > 0) {
          formData.append('wholesalePickupSlots', JSON.stringify(validSlots));
        }
      }

      const response = await axios.post('http://localhost:5000/api/product/add', formData
        // { headers: { token }, }
      );

      if (response.status === 201) {
        toast.success(response.data.message);
        // Reset form
        setName('');
        setDescription('');
        setFlowerType('Rose');
        setCategory('bouquet');
        setAvailabilityType('both');
        setBestseller(false);
        setStockQuantity('');
        setExpirationDate('');
        setRetailPrice('');
        setWholesalePrice('');
        setSizes([
          { size: 'Small', retailPrice: '', wholesalePrice: '', stock: '' },
          { size: 'Medium', retailPrice: '', wholesalePrice: '', stock: '' },
          { size: 'Large', retailPrice: '', wholesalePrice: '', stock: '' },
        ]);
        setPickupSlots([{ date: '', startTime: '', endTime: '' }]);
        setImage1(false);
        setImage2(false);
        setImage3(false);
        setImage4(false);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full items-start gap-3 px-4 sm:px-6 md:px-8">
      {/* Upload Images */}
      <div className="w-full">
        <p className="mb-2">Upload Images</p>
        <div className="flex gap-2 flex-wrap">
          <label htmlFor="image1">
            <img
              className="w-16 sm:w-20 cursor-pointer"
              src={!image1 ? assets.upload_area : URL.createObjectURL(image1)}
              alt=""
            />
            <input
              onChange={(e) => setImage1(e.target.files[0])}
              type="file"
              id="image1"
              hidden
            />
          </label>
          <label htmlFor="image2">
            <img
              className="w-16 sm:w-20 cursor-pointer"
              src={!image2 ? assets.upload_area : URL.createObjectURL(image2)}
              alt=""
            />
            <input
              onChange={(e) => setImage2(e.target.files[0])}
              type="file"
              id="image2"
              hidden
            />
          </label>
          <label htmlFor="image3">
            <img
              className="w-16 sm:w-20 cursor-pointer"
              src={!image3 ? assets.upload_area : URL.createObjectURL(image3)}
              alt=""
            />
            <input
              onChange={(e) => setImage3(e.target.files[0])}
              type="file"
              id="image3"
              hidden
            />
          </label>
          <label htmlFor="image4">
            <img
              className="w-16 sm:w-20 cursor-pointer"
              src={!image4 ? assets.upload_area : URL.createObjectURL(image4)}
              alt=""
            />
            <input
              onChange={(e) => setImage4(e.target.files[0])}
              type="file"
              id="image4"
              hidden
            />
          </label>
        </div>
      </div>

      {/* Product Name */}
      <div className="w-full">
        <p className="mb-2">Product Name</p>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          className="w-full md:max-w-[500px] px-3 py-2 border border-gray-300 rounded"
          type="text"
          placeholder="e.g., Red Rose Bouquet"
          required
        />
      </div>

      {/* Product Description */}
      <div className="w-full">
        <p className="mb-2">Product Description</p>
        <textarea
          onChange={(e) => setDescription(e.target.value)}
          value={description}
          className="w-full md:max-w-[500px] px-3 py-2 border border-gray-300 rounded"
          placeholder="Describe the product..."
          rows="4"
          required
        />
      </div>

      {/* Flower Type, Category, Availability Type */}
      <div className="flex flex-col sm:flex-row gap-3 w-full sm:gap-4 md:gap-8">
        {/* Flower Type */}
        <div className="w-full sm:w-auto sm:flex-1">
          <p className="mb-2">Flower Type</p>
          <select
            onChange={(e) => setFlowerType(e.target.value)}
            value={flowerType}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          >
            {flowerTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div className="w-full sm:w-auto sm:flex-1">
          <p className="mb-2">Category</p>
          <select
            onChange={(e) => setCategory(e.target.value)}
            value={category}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          >
            <option value="bouquet">Bouquet</option>
            <option value="arrangement">Arrangement</option>
            <option value="stems">Stems</option>
            <option value="bunches">Bunches</option>
          </select>
        </div>

        {/* Availability Type */}
        <div className="w-full sm:w-auto sm:flex-1">
          <p className="mb-2">Availability Type</p>
          <select
            onChange={(e) => setAvailabilityType(e.target.value)}
            value={availabilityType}
            className="w-full px-3 py-2 border border-gray-300 rounded"
          >
            <option value="retail">Retail Only</option>
            <option value="wholesale">Wholesale Only</option>
            <option value="both">Both (Retail & Wholesale)</option>
          </select>
        </div>
      </div>

      {/* Pricing - For Stems and Bunches (No Sizes) */}
      {!hasSizes && (
        <div className="w-full border border-gray-300 p-3 sm:p-4 rounded">
          <p className="mb-3 font-medium">Pricing</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {/* Retail Price */}
            {(availabilityType === 'retail' || availabilityType === 'both') && (
              <div className="w-full">
                <p className="mb-2 text-sm">Retail Price ($)</p>
                <input
                  onChange={(e) => setRetailPrice(e.target.value)}
                  value={retailPrice}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
            )}

            {/* Wholesale Price */}
            {(availabilityType === 'wholesale' || availabilityType === 'both') && (
              <div className="w-full">
                <p className="mb-2 text-sm">Wholesale Price ($)</p>
                <input
                  onChange={(e) => setWholesalePrice(e.target.value)}
                  value={wholesalePrice}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
            )}

            {/* Stock Quantity */}
            <div className="w-full">
              <p className="mb-2 text-sm">Stock Quantity</p>
              <input
                onChange={(e) => setStockQuantity(e.target.value)}
                value={stockQuantity}
                className="w-full px-3 py-2 border border-gray-300 rounded"
                type="number"
                placeholder="0"
                required
              />
            </div>
          </div>
        </div>
      )}

      {/* Sizes - For Bouquet and Arrangement */}
      {hasSizes && (
        <div className="w-full border border-gray-300 p-3 sm:p-4 rounded">
          <p className="mb-3 font-medium">Sizes & Pricing</p>
          <div className="space-y-4">
            {sizes.map((size, index) => (
              <div
                key={index}
                className="flex flex-col md:flex-row gap-3 pb-3 border-b last:border-b-0"
              >
                {/* Size Name */}
                <div className="md:w-24">
                  <p className="mb-2 text-sm font-medium">{size.size}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  {/* Retail Price */}
                  {(availabilityType === 'retail' || availabilityType === 'both') && (
                    <div className="flex-1">
                      <p className="mb-2 text-sm">Retail Price ($)</p>
                      <input
                        onChange={(e) =>
                          handleSizeChange(index, 'retailPrice', e.target.value)
                        }
                        value={size.retailPrice}
                        className="w-full px-3 py-2 border border-gray-300 rounded"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                  )}

                  {/* Wholesale Price */}
                  {(availabilityType === 'wholesale' || availabilityType === 'both') && (
                    <div className="flex-1">
                      <p className="mb-2 text-sm">Wholesale Price ($)</p>
                      <input
                        onChange={(e) =>
                          handleSizeChange(index, 'wholesalePrice', e.target.value)
                        }
                        value={size.wholesalePrice}
                        className="w-full px-3 py-2 border border-gray-300 rounded"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>
                  )}

                  {/* Stock */}
                  <div className="flex-1">
                    <p className="mb-2 text-sm">Stock</p>
                    <input
                      onChange={(e) => handleSizeChange(index, 'stock', e.target.value)}
                      value={size.stock}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      type="number"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expiration Date */}
      <div className="w-full">
        <p className="mb-2">Expiration Date (Optional)</p>
        <input
          onChange={(e) => setExpirationDate(e.target.value)}
          value={expirationDate}
          className="w-full md:max-w-[500px] px-3 py-2 border border-gray-300 rounded"
          type="date"
          placeholder="Select expiration date"
        />
        <p className="text-xs text-gray-500 mt-1">
          Leave blank if product doesn't expire
        </p>
      </div>

      {/* Wholesale Pickup Slots */}
      {showPickupSlots && (
        <div className="w-full border border-gray-300 p-3 sm:p-4 rounded">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
            <p className="font-medium">Wholesale Pickup Time Slots</p>
            <button
              type="button"
              onClick={addPickupSlot}
              className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 whitespace-nowrap"
            >
              + Add Slot
            </button>
          </div>
          <div className="space-y-3">
            {pickupSlots.map((slot, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 pb-3 border-b last:border-b-0"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Date */}
                  <div className="w-full">
                    <p className="mb-2 text-sm">Date</p>
                    <input
                      onChange={(e) =>
                        handlePickupSlotChange(index, 'date', e.target.value)
                      }
                      value={slot.date}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      type="date"
                    />
                  </div>

                  {/* Start Time */}
                  <div className="w-full">
                    <p className="mb-2 text-sm">Start Time</p>
                    <input
                      onChange={(e) =>
                        handlePickupSlotChange(index, 'startTime', e.target.value)
                      }
                      value={slot.startTime}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      type="time"
                    />
                  </div>

                  {/* End Time */}
                  <div className="w-full">
                    <p className="mb-2 text-sm">End Time</p>
                    <input
                      onChange={(e) =>
                        handlePickupSlotChange(index, 'endTime', e.target.value)
                      }
                      value={slot.endTime}
                      className="w-full px-3 py-2 border border-gray-300 rounded"
                      type="time"
                    />
                  </div>
                </div>

                {/* Remove Button */}
                {pickupSlots.length > 1 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removePickupSlot(index)}
                      className="px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Note: These time slots are for wholesale customers only
          </p>
        </div>
      )}

      {/* Bestseller Checkbox */}
      <div className="flex gap-2 mt-2">
        <input
          onChange={() => setBestseller((prev) => !prev)}
          checked={bestseller}
          type="checkbox"
          id="bestseller"
        />
        <label className="cursor-pointer" htmlFor="bestseller">
          Mark as Bestseller
        </label>
      </div>

      {/* Submit Button */}
      <button
        className="w-full sm:w-40 py-3 mt-4 bg-black text-white hover:bg-gray-800 rounded transition-colors"
        type="submit"
      >
        ADD PRODUCT
      </button>
    </form>
  );
};

export default Add;

{/*
  Key Responsive Changes:
Form Container - Added responsive padding (px-4 sm:px-6 md:px-8) to the form for better spacing on all screen sizes

Upload Images Section - Made images slightly smaller on mobile (w-16 sm:w-20) and added flex-wrap so they wrap on smaller screens

Input Fields - Changed max-w-[500px] to md:max-w-[500px] so inputs take full width on mobile/tablet and added rounded corners

Dropdown Selects (Flower Type, Category, Availability) - Made them full width on mobile and flex on larger screens with proper spacing

Pricing Sections - All pricing inputs now use w-full on mobile and flex responsively on larger screens with sm:flex-1 for equal distribution

Sizes & Pricing Section - Implemented a multi-level responsive layout:

Mobile: All fields stack vertically
Small screens: Price inputs go side-by-side
Medium+: Size name appears on the side with grouped inputs
Pickup Slots Section - Header button now stacks on mobile, and time slot inputs flow responsively with proper grouping

Submit Button - Full width on mobile (w-full) and fixed width on larger screens (sm:w-40)

General Improvements - Added rounded corners to all inputs/buttons and adjusted gap spacing for better mobile experience

The form will now display properly on:

Small screens (mobile): All elements stack vertically with full width
Medium screens (tablets): Elements start to arrange horizontally where appropriate
Large screens (desktop): Optimal layout with all responsive features


Changes Made:
Added state variable - Created expirationDate state at line 22

Added to form submission - The expiration date is now included in the form data sent to the backend at lines 101-103 (only if a date is selected)

Added to form reset - When the form is successfully submitted, the expiration date field is reset at line 172

Added UI field - Added a responsive date input field at lines 329-342 with:

Label: "Expiration Date (Optional)"
Full width on mobile, max-width on larger screens
Helper text explaining it's optional
Proper responsive styling matching the rest of the form
The expiration date field is:

Optional - Users can leave it blank if the product doesn't expire
Fully responsive - Works on mobile, tablet, and desktop screens
Properly integrated - Submitted with the form and reset after successful submission
*/}

// import React, { useState } from 'react'
// import { assets } from '../assets/assets'
// import axios from 'axios'
// import { backendUrl } from '../App'
// import { toast } from 'react-toastify'

// const Add = ({ token }) => {

//   const [image1, setImage1] = useState(false)
//   const [image2, setImage2] = useState(false)
//   const [image3, setImage3] = useState(false)
//   const [image4, setImage4] = useState(false)

//   const [name, setName] = useState('')
//   const [description, setDescription] = useState('')
//   const [price, setPrice] = useState('')
//   const [category, setCategory] = useState('Men')
//   const [subCategory, setSubcategory] = useState('Topwear')
//   const [bestseller, setBestseller] = useState(false)
//   const [sizes, setSizes] = useState([])

//   const handleSubmit = async (e) => {
//     e.preventDefault()
    
//     try {
//       const formData = new FormData()

//       formData.append("name", name)
//       formData.append("description", description)
//       formData.append("price", price)
//       formData.append("category", category)
//       formData.append("subCategory", subCategory)
//       formData.append("bestseller", bestseller)
//       formData.append("sizes", JSON.stringify(sizes))

//       image1 &&formData.append("image1", image1)
//       image2 &&formData.append("image2", image2)
//       image3 &&formData.append("image3", image3)
//       image4 &&formData.append("image4", image4)

//       const response = await axios.post(backendUrl + '/api/product/add', formData, {headers: {token}})

//       if (response.status == 201) {
//         toast.success(response.data.message)
//         setName('')
//         setDescription('')
//         setPrice('')
//         setImage1(false)
//         setImage2(false)
//         setImage3(false)
//         setImage4(false)
//         // setSizes([])
//       } else {
//         toast.error(response.data.message)
//       }

//     } catch (error) {
//       console.log(error);
//       toast.error(error.message)
      
//     }
//   }


//   return (
//     <form onSubmit={handleSubmit} className='flex flex-col w-full items-start gap-3'>
//       <div>
//         <p className='mb-2'>Upload Image</p>
//         <div className='flex gap-2'>
//           <label htmlFor="image1">
//             <img className='w-20' src={!image1 ? assets.upload_area : URL.createObjectURL(image1)} alt="" />
//             <input onChange={(e) => setImage1(e.target.files[0])} type="file" id="image1" hidden/>
//           </label>
//           <label htmlFor="image2">
//             <img className='w-20' src={!image2 ? assets.upload_area : URL.createObjectURL(image2)} alt="" />
//             <input onChange={(e) => setImage2(e.target.files[0])} type="file" id="image2" hidden/>
//           </label>
//           <label htmlFor="image3">
//             <img className='w-20' src={!image3 ? assets.upload_area : URL.createObjectURL(image3)} alt="" />
//             <input onChange={(e) => setImage3(e.target.files[0])} type="file" id="image3" hidden/>
//           </label>
//           <label htmlFor="image4">
//             <img className='w-20' src={!image4 ? assets.upload_area : URL.createObjectURL(image4)} alt="" />
//             <input onChange={(e) => setImage4(e.target.files[0])} type="file" id="image4" hidden/>
//           </label>
//         </div>
//       </div>
//       <div className='w-full'>
//         <p className='mb-2'>Product Name</p>
//         <input onChange={(e)=> setName(e.target.value)} value={name} className='w-full max-w-[500px] px-3 py-2' type="text" placeholder='Product Type' required />
//       </div>
//       <div className='w-full'>
//         <p className='mb-2'>Product Description</p>
//         <textarea  onChange={(e)=> setDescription(e.target.value)} value={description} className='w-full max-w-[500px] px-3 py-2' type="text" placeholder='Product Description' required />
//       </div>

//       <div className='flex flex-col sm:flex-row gap-2 w-full sm:gap-8'>
//         <div>
//           <p className='mb-2'>Product Category</p>
//           <select  onChange={(e)=> setCategory(e.target.value)} className='w-full px-3 py-2'>
//             <option value="Men">Men</option>
//             <option value="Women">Women</option>
//             <option value="Kids">Kids</option>
//           </select>
//         </div>
//         <div>
//           <p className='mb-2'>Sub Category</p>
//           <select  onChange={(e)=> setSubcategory(e.target.value)} className='w-full px-3 py-2'>
//             <option value="Topwear">Top Wear</option>
//             <option value="Bottomwear">Bottomwear</option>
//             <option value="WinterWear">WinterWear</option>
//           </select>
//         </div>
//         <div>
//           <p className='mb-2'>Product Price</p>
//           <input  onChange={(e)=> setPrice(e.target.value)} value={price} className='w-full px-3 py-2 sm:w-[120px]' type="Number" placeholder='25'/>
//         </div>
//       </div>

//       <div>
//         <p className='mb-2'>Product Sizes</p>
//         <div className="flex gap-3">
//           {['S','M','L','XL','XXL'].map(size => (
//             <div key={size} onClick={() => {
//               setSizes(prev => 
//                 prev.includes(size) 
//                   ? prev.filter(item => item !== size) 
//                   : [...prev, size]  // <-- include the size here
//               )
//             }}>
//               <p className={`${sizes.includes(size) ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>{size}</p>
//             </div>
//           ))}
//         </div>

//         {/* <div onClick={() => setSizes(prev => prev.includes('S') 
//           ? prev.filter( item => item !== 'S') 
//           : [...prev, 'S'])} className='flex gap-3'>
//           <div>
//             <p className={`${sizes.includes('S') ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>S</p>
//           </div>

//           <div onClick={() => setSizes(prev => prev.includes('M') 
//           ? prev.filter( item => item !== 'M') 
//           : [...prev, 'M'])}>
//             <p className={`${sizes.includes('M') ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>M</p>
//           </div>

//           <div onClick={() => setSizes(prev => prev.includes('L') 
//           ? prev.filter( item => item !== 'L') 
//           : [...prev, 'L'])}>
//             <p className={`${sizes.includes('L') ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>L</p>
//           </div>

//           <div onClick={() => setSizes(prev => prev.includes('XL') 
//           ? prev.filter( item => item !== 'XL') 
//           : [...prev, 'XL'])}>
//             <p className={`${sizes.includes('XL') ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>XL</p>
//           </div>

//           <div onClick={() => setSizes(prev => prev.includes('XXL') 
//           ? prev.filter( item => item !== 'XXL') 
//           : [...prev, 'XXL'])}>
//             <p className={`${sizes.includes('XXL') ? 'bg-pink-100' : 'bg-slate-200'} px-3 py-2 cursor-pointer`}>XXL</p>
//           </div>
//         </div> */}
//       </div>

//       <div className='flex gap-2 mt-2'>
//         <input onChange={() => setBestseller(prev => !prev)} checked={bestseller} type="checkbox" id="bestseller" />
//         <label className='cursor-pointer' htmlFor="bestseller">Add to Bestseller</label>
//       </div>

//       <button className='w-28 py-3 mt-4 bg-black text-white' type='submit'>ADD</button>

//     </form>
//   )
// }

// export default Add
