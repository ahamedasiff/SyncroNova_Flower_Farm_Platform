import React from 'react';
import { Link } from 'react-router-dom';

const ProductItem = ({ id, name, image, price, availabilityType }) => {
  return (
    <Link to={`/product/${id}`} className="text-gray-700 cursor-pointer">
      <div className="overflow-hidden">
        <img
          className="hover:scale-110 transition ease-in-out w-full h-64 object-cover"
          src={image[0] || image}
          alt={name}
        />
      </div>
      <p className="pt-3 pb-1 text-sm">{name}</p>
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium">${price}</p>
        {availabilityType && (
          <span className={`text-xs px-2 py-1 rounded ${
            availabilityType === 'retail' 
              ? 'bg-blue-100 text-blue-600' 
              : availabilityType === 'wholesale'
              ? 'bg-green-100 text-green-600'
              : 'bg-purple-100 text-purple-600'
          }`}>
            {availabilityType === 'both' ? 'Retail & Wholesale' : availabilityType.charAt(0).toUpperCase() + availabilityType.slice(1)}
          </span>
        )}
      </div>
    </Link>
  );
};

export default ProductItem;