import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';

const List = ({ token }) => {
  const [list, setList] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  // Edit form states
  const [retailPrice, setRetailPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [sizes, setSizes] = useState([]);
  const [pickupSlots, setPickupSlots] = useState([]);
  

  const fetchList = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/product/list-all');

      if (response.data.success) {
        // Filter out expired products
        const activeProducts = response.data.products.filter((product) => {
          if (!product.expirationDate) return true;
          const expirationDate = new Date(product.expirationDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          expirationDate.setHours(0, 0, 0, 0);
          return expirationDate >= today;
        });
        setList(activeProducts);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const removeProduct = async (id) => {
    try {
      const response = await axios.delete(
        `http://localhost:5000/api/product/remove/${id}`
        // { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchList();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Open edit modal
  const openEditModal = (product) => {
    setEditProduct(product);
    
    // Check if product has sizes (bouquet/arrangement)
    const hasSizes = product.sizes && product.sizes.length > 0;
    
    if (hasSizes) {
      setSizes(product.sizes.map(s => ({
        size: s.size,
        retailPrice: s.retailPrice || '',
        wholesalePrice: s.wholesalePrice || '',
        stock: s.stock || ''
      })));
    } else {
      setRetailPrice(product.retailPrice || '');
      setWholesalePrice(product.wholesalePrice || '');
      setStockQuantity(product.stockQuantity || '');
    }
    
    setExpirationDate(product.expirationDate || '');
    
    // Parse pickup slots
    if (product.wholesalePickupSlots && product.wholesalePickupSlots.length > 0) {
      const slots = product.wholesalePickupSlots.map(slot => {
        const [startTime, endTime] = slot.time ? slot.time.split('-') : ['', ''];
        return {
          date: slot.date || '',
          startTime: startTime || '',
          endTime: endTime || '',
          maxOrders: slot.maxOrders || '10'
        };
      });
      setPickupSlots(slots);
    } else {
      setPickupSlots([{ date: '', startTime: '', endTime: '', maxOrders: '10' }]);
    }

    setShowEditModal(true);
  };

  // Close edit modal
  const closeEditModal = () => {
    setShowEditModal(false);
    setEditProduct(null);
    setRetailPrice('');
    setWholesalePrice('');
    setStockQuantity('');
    setExpirationDate('');
    setSizes([]);
    setPickupSlots([]);
  };

  // Handle size change
  const handleSizeChange = (index, field, value) => {
    const newSizes = [...sizes];
    newSizes[index][field] = value;
    setSizes(newSizes);
  };

  // Handle pickup slot change
  const handlePickupSlotChange = (index, field, value) => {
    const newSlots = [...pickupSlots];
    newSlots[index][field] = value;
    setPickupSlots(newSlots);
  };

  // Add pickup slot
  const addPickupSlot = () => {
    setPickupSlots([...pickupSlots, { date: '', startTime: '', endTime: '', maxOrders: '10' }]);
  };

  // Remove pickup slot
  const removePickupSlot = (index) => {
    const newSlots = pickupSlots.filter((_, i) => i !== index);
    setPickupSlots(newSlots);
  };

  // Update product
  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();

      const hasSizes = editProduct.sizes && editProduct.sizes.length > 0;

      // Add prices and stock based on product type
      if (hasSizes) {
        // For bouquet/arrangement - send sizes
        const sizesData = sizes.map(size => ({
          size: size.size,
          ...(editProduct.availabilityType === 'retail' || editProduct.availabilityType === 'both'
            ? { retailPrice: parseFloat(size.retailPrice) || 0 }
            : {}),
          ...(editProduct.availabilityType === 'wholesale' || editProduct.availabilityType === 'both'
            ? { wholesalePrice: parseFloat(size.wholesalePrice) || 0 }
            : {}),
          stock: parseInt(size.stock) || 0,
        }));

        formData.append('sizes', JSON.stringify(sizesData));
        formData.append('stockQuantity', sizesData.reduce((sum, s) => sum + s.stock, 0));
      } else {
        // For stems/bunches - send direct prices
        if (retailPrice) formData.append('retailPrice', retailPrice);
        if (wholesalePrice) formData.append('wholesalePrice', wholesalePrice);
        if (stockQuantity) formData.append('stockQuantity', stockQuantity);
      }

      // Add expiration date
      if (expirationDate) {
        formData.append('expirationDate', expirationDate);
      }

      // Add pickup slots
      const showPickupSlots = editProduct.availabilityType === 'wholesale' || 
                             editProduct.availabilityType === 'both';
      
      if (showPickupSlots) {
        const validSlots = pickupSlots
          .filter(slot => slot.date && slot.startTime && slot.endTime)
          .map(slot => ({
            date: slot.date,
            time: `${slot.startTime}-${slot.endTime}`,
            maxOrders: parseInt(slot.maxOrders) || 10,
            bookedOrders: 0
          }));

        if (validSlots.length > 0) {
          formData.append('wholesalePickupSlots', JSON.stringify(validSlots));
        }
      }

      const response = await axios.put(
        `http://localhost:5000/api/product/update/${editProduct.id}`,
        formData,
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        closeEditModal();
        await fetchList();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No expiration';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysUntilExpiration = (dateString) => {
    if (!dateString) return null;
    const expirationDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expirationDate.setHours(0, 0, 0, 0);
    const diffTime = expirationDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getExpirationBadge = (dateString) => {
    const daysLeft = getDaysUntilExpiration(dateString);
    
    if (daysLeft === null) {
      return <span className="text-xs text-gray-500">No expiration</span>;
    }
    
    if (daysLeft <= 0) {
      return (
        <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
          Expired
        </span>
      );
    } else if (daysLeft <= 3) {
      return (
        <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">
          {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
        </span>
      );
    } else if (daysLeft <= 7) {
      return (
        <span className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded">
          {daysLeft} days left
        </span>
      );
    } else {
      return (
        <span className="text-xs text-gray-600">
          {daysLeft} days left
        </span>
      );
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const hasSizes = editProduct && editProduct.sizes && editProduct.sizes.length > 0;
  const showPickupSlots = editProduct && (editProduct.availabilityType === 'wholesale' || 
                                          editProduct.availabilityType === 'both');

  return (
    <>
      <p className="mb-2 text-lg font-medium">Active Products List</p>
      <p className="mb-4 text-sm text-gray-600">
        Total: {list.length} active product{list.length !== 1 ? 's' : ''}
      </p>
      <div className="flex flex-col gap-2">
        {/* List Table Title */}
        <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr_1.5fr_1.5fr] items-center py-1 px-2 border bg-gray-100 text-sm">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Availability</b>
          <b>Price</b>
          <b>Stock</b>
          <b>Expiration</b>
          <b className="text-center">Actions</b>
        </div>

        {/* Product List */}
        {list.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No active products found
          </div>
        ) : (
          list.map((item, index) => (
            <div
              className="grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr_1.5fr_1.5fr] items-center gap-2 py-1 px-2 border text-sm"
              key={index}
            >
              {/* Image */}
              <img className="w-12" src={item.images[0]} alt="" />

              {/* Name */}
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-gray-500">{item.flowerType}</p>
              </div>

              {/* Category */}
              <p className="capitalize">{item.category}</p>

              {/* Availability */}
              <p className="capitalize text-xs">
                <span
                  className={`px-2 py-1 rounded ${
                    item.availabilityType === 'retail'
                      ? 'bg-blue-100 text-blue-600'
                      : item.availabilityType === 'wholesale'
                      ? 'bg-green-100 text-green-600'
                      : 'bg-purple-100 text-purple-600'
                  }`}
                >
                  {item.availabilityType}
                </span>
              </p>

              {/* Price */}
              <div className="text-xs">
                {item.sizes && item.sizes.length > 0 ? (
                  <div className="space-y-1">
                    {item.sizes.map((size, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="text-gray-500 font-medium">{size.size}:</span>
                        <span className="text-gray-700">
                          {size.retailPrice
                            ? `${currency}${size.retailPrice}`
                            : size.wholesalePrice
                            ? `${currency}${size.wholesalePrice}`
                            : 'N/A'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>
                    {item.retailPrice
                      ? `${currency}${item.retailPrice}`
                      : `${currency}${item.wholesalePrice}`}
                  </p>
                )}
              </div>

              {/* Stock */}
              <div className="text-xs">
                {item.sizes && item.sizes.length > 0 ? (
                  <div className="space-y-1">
                    {item.sizes.map((size, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="text-gray-500 font-medium">{size.size}:</span>
                        <span className={`font-semibold ${
                          (size.stock || 0) === 0
                            ? 'text-red-600'
                            : (size.stock || 0) <= 10
                            ? 'text-orange-600'
                            : 'text-green-600'
                        }`}>
                          {size.stock || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`font-semibold ${
                    (item.stockQuantity || 0) === 0
                      ? 'text-red-600'
                      : (item.stockQuantity || 0) <= 10
                      ? 'text-orange-600'
                      : 'text-green-600'
                  }`}>
                    {item.stockQuantity || 0}
                  </p>
                )}
              </div>

              {/* Expiration */}
              <div>
                <p className="text-xs text-gray-600 mb-1">
                  {formatDate(item.expirationDate)}
                </p>
                {getExpirationBadge(item.expirationDate)}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => openEditModal(item)}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => openEditModal(item)}
                  className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-blue-600"
                >
                  delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && editProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-semibold">Edit Product: {editProduct.name}</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="p-6 space-y-6">
              {/* Product Info Display (Read-only) */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Category:</span> {editProduct.category}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Availability:</span> {editProduct.availabilityType}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Flower Type:</span> {editProduct.flowerType}
                </p>
              </div>

              {/* Prices and Stock */}
              {hasSizes ? (
                <div>
                  <label className="block text-sm font-medium mb-2">Size Pricing & Stock</label>
                  <div className="space-y-3">
                    {sizes.map((size, index) => (
                      <div key={index} className="grid grid-cols-4 gap-3 p-3 border rounded">
                        <div>
                          <label className="text-xs text-gray-600">{size.size}</label>
                        </div>
                        {(editProduct.availabilityType === 'retail' || editProduct.availabilityType === 'both') && (
                          <div>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Retail Price"
                              value={size.retailPrice}
                              onChange={(e) => handleSizeChange(index, 'retailPrice', e.target.value)}
                              className="w-full px-2 py-1 border rounded text-sm"
                            />
                          </div>
                        )}
                        {(editProduct.availabilityType === 'wholesale' || editProduct.availabilityType === 'both') && (
                          <div>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="Wholesale Price"
                              value={size.wholesalePrice}
                              onChange={(e) => handleSizeChange(index, 'wholesalePrice', e.target.value)}
                              className="w-full px-2 py-1 border rounded text-sm"
                            />
                          </div>
                        )}
                        <div>
                          <input
                            type="number"
                            placeholder="Stock"
                            value={size.stock}
                            onChange={(e) => handleSizeChange(index, 'stock', e.target.value)}
                            className="w-full px-2 py-1 border rounded text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(editProduct.availabilityType === 'retail' || editProduct.availabilityType === 'both') && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Retail Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={retailPrice}
                        onChange={(e) => setRetailPrice(e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                        placeholder="0.00"
                      />
                    </div>
                  )}
                  {(editProduct.availabilityType === 'wholesale' || editProduct.availabilityType === 'both') && (
                    <div>
                      <label className="block text-sm font-medium mb-1">Wholesale Price</label>
                      <input
                        type="number"
                        step="0.01"
                        value={wholesalePrice}
                        onChange={(e) => setWholesalePrice(e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                        placeholder="0.00"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium mb-1">Stock Quantity</label>
                    <input
                      type="number"
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      className="w-full px-3 py-2 border rounded"
                      placeholder="0"
                    />
                  </div>
                </div>
              )}

              {/* Expiration Date */}
              <div>
                <label className="block text-sm font-medium mb-1">Expiration Date</label>
                <input
                  type="date"
                  value={expirationDate}
                  onChange={(e) => setExpirationDate(e.target.value)}
                  className="w-full max-w-xs px-3 py-2 border rounded"
                />
                <p className="text-xs text-gray-500 mt-1">Leave empty to remove expiration</p>
              </div>

              {/* Wholesale Pickup Slots */}
              {showPickupSlots && (
                <div>
                  <label className="block text-sm font-medium mb-2">Wholesale Pickup Slots</label>
                  <div className="space-y-3">
                    {pickupSlots.map((slot, index) => (
                      <div key={index} className="grid grid-cols-5 gap-2 p-3 border rounded">
                        <input
                          type="date"
                          value={slot.date}
                          onChange={(e) => handlePickupSlotChange(index, 'date', e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => handlePickupSlotChange(index, 'startTime', e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => handlePickupSlotChange(index, 'endTime', e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Max Orders"
                          value={slot.maxOrders}
                          onChange={(e) => handlePickupSlotChange(index, 'maxOrders', e.target.value)}
                          className="px-2 py-1 border rounded text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removePickupSlot(index)}
                          className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                          disabled={pickupSlots.length === 1}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addPickupSlot}
                    className="mt-2 px-4 py-2 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                  >
                    Add Slot
                  </button>
                </div>
              )}

              {/* Current Images - Display Only */}
              <div>
                <label className="block text-sm font-medium mb-2">Product Images</label>
                <div className="flex gap-3 flex-wrap">
                  {editProduct.images && editProduct.images.length > 0 ? (
                    editProduct.images.map((image, idx) => (
                      <div key={idx} className="border rounded p-2 bg-gray-50">
                        <img
                          className="w-20 h-20 object-cover rounded"
                          src={image}
                          alt={`Product ${idx + 1}`}
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No images available</p>
                  )}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Update Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default List;

// import axios from 'axios';
// import React, { useEffect, useState } from 'react';
// import { backendUrl, currency } from '../App';
// import { toast } from 'react-toastify';

// const List = ({ token }) => {
//   const [list, setList] = useState([]);

//   const fetchList = async () => {
//     try {
//       const response = await axios.get('http://localhost:5000/api/product/list-all');

//       if (response.data.success) {
//         // Filter out expired products
//         const activeProducts = response.data.products.filter((product) => {
//           if (!product.expirationDate) return true; // No expiration means active
//           const expirationDate = new Date(product.expirationDate);
//           const today = new Date();
//           today.setHours(0, 0, 0, 0);
//           expirationDate.setHours(0, 0, 0, 0);
//           return expirationDate >= today; // Show only non-expired products
//         });
//         setList(activeProducts);
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   const removeProduct = async (id) => {
//     try {
//       const response = await axios.post(
//         `http://localhost:5000/api/product/remove/${id}`
//       );

//       if (response.data.success) {
//         toast.success(response.data.message);
//         await fetchList();
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return 'No expiration';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-AU', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric',
//     });
//   };

//   const getDaysUntilExpiration = (dateString) => {
//     if (!dateString) return null;
//     const expirationDate = new Date(dateString);
//     const today = new Date();
//     today.setHours(0, 0, 0, 0);
//     expirationDate.setHours(0, 0, 0, 0);
//     const diffTime = expirationDate - today;
//     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
//     return diffDays;
//   };

//   const getExpirationBadge = (dateString) => {
//     const daysLeft = getDaysUntilExpiration(dateString);
    
//     if (daysLeft === null) {
//       return <span className="text-xs text-gray-500">No expiration</span>;
//     }
    
//     if (daysLeft <= 0) {
//       return (
//         <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
//           Expired
//         </span>
//       );
//     } else if (daysLeft <= 3) {
//       return (
//         <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">
//           {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
//         </span>
//       );
//     } else if (daysLeft <= 7) {
//       return (
//         <span className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded">
//           {daysLeft} days left
//         </span>
//       );
//     } else {
//       return (
//         <span className="text-xs text-gray-600">
//           {daysLeft} days left
//         </span>
//       );
//     }
//   };

//   useEffect(() => {
//     fetchList();
//   }, []);

//   return (
//     <>
//       <p className="mb-2 text-lg font-medium">Active Products List</p>
//       <p className="mb-4 text-sm text-gray-600">
//         Total: {list.length} active product{list.length !== 1 ? 's' : ''}
//       </p>
//       <div className="flex flex-col gap-2">
//         {/* List Table Title */}
//         <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1.5fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm">
//           <b>Image</b>
//           <b>Name</b>
//           <b>Category</b>
//           <b>Availability</b>
//           <b>Price</b>
//           <b>Expiration</b>
//           <b className="text-center">Action</b>
//         </div>

//         {/* Product List */}
//         {list.length === 0 ? (
//           <div className="text-center py-10 text-gray-500">
//             No active products found
//           </div>
//         ) : (
//           list.map((item, index) => (
//             <div
//               className="grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr_1.5fr_1fr] items-center gap-2 py-1 px-2 border text-sm"
//               key={index}
//             >
//               {/* Image */}
//               <img className="w-12" src={item.images[0]} alt="" />

//               {/* Name */}
//               <div>
//                 <p className="font-medium">{item.name}</p>
//                 <p className="text-xs text-gray-500">{item.flowerType}</p>
//               </div>

//               {/* Category */}
//               <p className="capitalize">{item.category}</p>

//               {/* Availability */}
//               <p className="capitalize text-xs">
//                 <span
//                   className={`px-2 py-1 rounded ${
//                     item.availabilityType === 'retail'
//                       ? 'bg-blue-100 text-blue-600'
//                       : item.availabilityType === 'wholesale'
//                       ? 'bg-green-100 text-green-600'
//                       : 'bg-purple-100 text-purple-600'
//                   }`}
//                 >
//                   {item.availabilityType}
//                 </span>
//               </p>

//               {/* Price */}
//               <div className="text-xs">
//                 {item.sizes && item.sizes.length > 0 ? (
//                   <div className="space-y-1">
//                     {item.sizes.map((size, idx) => (
//                       <div key={idx} className="flex items-center gap-1">
//                         <span className="text-gray-500 font-medium">{size.size}:</span>
//                         <span className="text-gray-700">
//                           {size.retailPrice
//                             ? `${currency}${size.retailPrice}`
//                             : size.wholesalePrice
//                             ? `${currency}${size.wholesalePrice}`
//                             : 'N/A'}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <p>
//                     {item.retailPrice
//                       ? `${currency}${item.retailPrice}`
//                       : `${currency}${item.wholesalePrice}`}
//                   </p>
//                 )}
//               </div>

//               {/* Expiration */}
//               <div>
//                 <p className="text-xs text-gray-600 mb-1">
//                   {formatDate(item.expirationDate)}
//                 </p>
//                 {getExpirationBadge(item.expirationDate)}
//               </div>

//               {/* Action */}
//               <p
//                 onClick={() => removeProduct(item.id)}
//                 className="text-right md:text-center cursor-pointer text-lg hover:text-red-600"
//               >
//                 X
//               </p>
//             </div>
//           ))
//         )}
//       </div>
//     </>
//   );
// };

// export default List;

{/* 
Changes Made:
1. Fixed API endpoint (line 11)
Changed from /api/product/list → /api/product/all
This fetches ALL products (admin view) instead of just public products
2. Removed filtering logic (lines 13-14)
Removed the client-side expiration filtering since admins should see ALL products
The backend's /api/product/all returns everything
3. Fixed remove endpoint (lines 26-28)
Changed from POST with double slash //api/product/remove
To DELETE with proper URL: DELETE /api/product/remove/${id}
Backend expects DELETE method with ID in URL path
4. Fixed image field (line 131)
Changed item.image[0] → item.images[0]
Backend model uses images (plural)
5. Fixed ID field (line 187)
Changed item._id → item.id
PostgreSQL uses UUID in id field, not MongoDB's _id
6. Updated UI text (lines 103-105, 122)
Changed "Active Products" to "All Products" since admins see everything
Now your List page will:

✅ Fetch all products from the backend (including expired ones)
✅ Display product images correctly
✅ Delete products using the correct API endpoint
✅ Show all product information including expiration badges
✅ Work with PostgreSQL UUID IDs
  */}


{/*
  Changes Made to ExpiredProducts.jsx:
1. Fixed API endpoint (line 11)
Changed from /api/product/list → /api/product/expired
Now uses the backend's dedicated expired products endpoint
2. Removed client-side filtering (lines 13-14)
Backend handles the expiration logic now
Cleaner and more efficient
3. Fixed remove endpoint (lines 26-27)
Changed to DELETE method: DELETE /api/product/remove/${id}
4. Fixed image field (line 104)
Changed item.image[0] → item.images[0]
5. Fixed ID field (line 164)
Changed item._id → item.id for PostgreSQL
6. Updated price display (lines 132-146)
Now shows all size prices instead of just the first one
Same format as the main List page
Changes Made to List.jsx:
1. Added expiration filtering (lines 14-23)
Filters out expired products on the client side
Only shows active (non-expired) products
Products with no expiration date are always shown
2. Updated UI text (lines 112-114, 131)
Changed to "Active Products List"
Shows "active product" count
Result:
Now your admin panel will properly:

✅ Show only active products in the List page
✅ Show only expired products in the ExpiredProducts page
✅ Display all size prices for bouquets/arrangements in both pages
✅ Use correct API endpoints and field names
✅ Work with PostgreSQL UUID IDs
The expired products will no longer appear in your active list and will only show up in the dedicated Expired Products page!
  */}
// import axios from 'axios'
// import React, { useEffect, useState } from 'react'
// import { backendUrl, currency } from '../App'
// import { toast } from 'react-toastify'

// const List = ({token}) => {

//   const [list, setList] = useState([])

//   const fetchList = async () => {
//     try {
      
//       const response = await axios.get(backendUrl + '/api/product/list')

//       if (response.data.products) {
//         setList(response.data.products)
//       } else {
//         toast.error(response.data.message)
//       }

//       // setList(response.data.products)
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message)
//     }
//   }

//   const removeProduct = async (id) => {
//       try {
//         const response = await axios.post(backendUrl + '/api/product/remove', {id}, {headers: {token}})

//         if (response.data) {
//           toast.success(response.data.message)
//           await fetchList()
//         } else {
//           toast.error(response.data.message)
//         }
//       } catch (error) {
//         console.log(error);
//         toast.error(error.message)
//       }
//   }

//   useEffect(() => {
//     fetchList()
//   }, [])

//   return (
//     <>
//       <p className='mb-2'>All Products List</p>
//       <div className='flex flex-col gap-2'>
//         {/*List Table Title */}
//         <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center py-1 px-2 border bg-gray-100 text-sm'>
//           <b>Image</b>
//           <b>Name</b>
//           <b>Category</b>
//           <b>Price</b>
//           <b className='text-center'>Action</b>
//         </div>

//         {/* Product List */}

//         {
//           list.map((item, index) => (
//             <div className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border text-sm' key={index}>
//               <img className='w-12' src={item.image[0]} alt="" />
//               <p>{item.name}</p>
//               <p>{item.category}</p>
//               <p>{currency}{item.price}</p>
//               <p onClick={() => removeProduct(item._id)} className='text-right md:text-center cursor-pointer text-lg'>X</p>

//             </div>
//           ))
//         }

//       </div>
//     </>
//   )
// }

// export default List
