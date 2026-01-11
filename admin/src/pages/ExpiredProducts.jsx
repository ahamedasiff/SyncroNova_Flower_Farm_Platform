import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';

const ExpiredProducts = ({ token }) => {
  const [expiredList, setExpiredList] = useState([]);

  const fetchExpiredProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/product/expired');

      if (response.data.success) {
        setExpiredList(response.data.products);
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
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchExpiredProducts();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysExpired = (dateString) => {
    const expirationDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expirationDate.setHours(0, 0, 0, 0);
    const diffTime = today - expirationDate;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  useEffect(() => {
    fetchExpiredProducts();
  }, []);

  return (
    <>
      <div className="mb-4">
        <p className="text-lg font-medium text-red-600">Expired Products</p>
        <p className="text-sm text-gray-600 mt-1">
          Total: {expiredList.length} expired product{expiredList.length !== 1 ? 's' : ''}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          These products have passed their expiration date and should be removed from inventory
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {/* List Table Title */}
        <div className="hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1.5fr_1fr] items-center py-1 px-2 border bg-red-50 text-sm">
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Availability</b>
          <b>Price</b>
          <b>Expired Date</b>
          <b className="text-center">Action</b>
        </div>

        {/* Expired Product List */}
        {expiredList.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-green-50 border border-green-200 rounded">
            <p className="text-green-600 font-medium">✓ No expired products</p>
            <p className="text-sm text-gray-600 mt-2">
              All products are within their expiration dates
            </p>
          </div>
        ) : (
          expiredList.map((item, index) => (
            <div
              className="grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr_1.5fr_1fr] items-center gap-2 py-1 px-2 border border-red-200 bg-red-50 text-sm"
              key={index}
            >
              {/* Image */}
              <img className="w-12 opacity-60" src={item.images[0]} alt="" />

              {/* Name */}
              <div>
                <p className="font-medium text-gray-800">{item.name}</p>
                <p className="text-xs text-gray-500">{item.flowerType}</p>
              </div>

              {/* Category */}
              <p className="capitalize text-gray-700">{item.category}</p>

              {/* Availability */}
              <p className="capitalize text-xs">
                <span
                  className={`px-2 py-1 rounded opacity-60 ${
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
              <div className="text-xs text-gray-700">
                {item.sizes && item.sizes.length > 0 ? (
                  <div className="space-y-1">
                    {item.sizes.map((size, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="text-gray-600 font-medium">{size.size}:</span>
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

              {/* Expiration Info */}
              <div>
                <p className="text-xs text-red-700 font-medium mb-1">
                  {formatDate(item.expirationDate)}
                </p>
                <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">
                  Expired {getDaysExpired(item.expirationDate)} day
                  {getDaysExpired(item.expirationDate) !== 1 ? 's' : ''} ago
                </span>
              </div>

              {/* Action */}
              <div className="text-right md:text-center">
                <button
                  onClick={() => removeProduct(item.id)}
                  className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Additional Information */}
      {expiredList.length > 0 && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
          <p className="text-sm font-medium text-yellow-800 mb-2">
            ⚠️ Action Required
          </p>
          <ul className="text-xs text-yellow-700 space-y-1 ml-4 list-disc">
            <li>Review expired products and remove them from inventory</li>
            <li>Check for any pending orders with expired products</li>
            <li>Update stock levels after removing expired items</li>
            <li>Consider adjusting ordering quantities to reduce waste</li>
          </ul>
        </div>
      )}
    </>
  );
};

export default ExpiredProducts;