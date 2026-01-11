import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from './Title';
import ProductItem from './ProductItem';

const backendUrl = 'http://localhost:5000';

const RetailProducts = () => {
  const [retailProducts, setRetailProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRetailProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + '/api/product/list', {
        params: { availabilityType: 'retail' }
      });

      if (response.data.success) {
        setRetailProducts(response.data.products.slice(0, 10));
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch retail products error:', error);
      toast.error('Failed to load retail products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRetailProducts()
  }, []);

  if (loading) {
    return (
      <div className="my-10">
        <div className="text-center py-8 text-3xl">
          <Title text1={'RETAIL'} text2={'COLLECTION'} />
        </div>
        <div className="text-center py-10 text-gray-500">
          Loading retail products...
        </div>
      </div>
    );
  }

  if (retailProducts.length === 0) {
    return null;
  }

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title text1={'RETAIL'} text2={'COLLECTION'} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Explore our beautiful selection of flowers perfect for any occasion.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {retailProducts.map((item, index) => (
          <ProductItem
            key={index}
            id={item.id}
            image={item.images}
            name={item.name}
            price={item.retailPrice || (item.sizes && item.sizes[0]?.retailPrice)}
            availabilityType={item.availabilityType}
          />
        ))}
      </div>
    </div>
  );
};

export default RetailProducts;