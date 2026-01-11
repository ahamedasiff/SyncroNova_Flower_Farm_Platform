import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from './Title';
import ProductItem from './ProductItem';

const backendUrl = 'http://localhost:5000';

const WholesaleProducts = () => {
  const [wholesaleProducts, setWholesaleProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWholesaleProducts();
  }, []);

  const fetchWholesaleProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + '/api/product/list', {
        params: { availabilityType: 'wholesale' }
      });

      if (response.data.success) {
        setWholesaleProducts(response.data.products.slice(0, 10));
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch wholesale products error:', error);
      toast.error('Failed to load wholesale products');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="my-10">
        <div className="text-center py-8 text-3xl">
          <Title text1={'WHOLESALE'} text2={'COLLECTION'} />
        </div>
        <div className="text-center py-10 text-gray-500">
          Loading wholesale products...
        </div>
      </div>
    );
  }

  if (wholesaleProducts.length === 0) {
    return null;
  }

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title text1={'WHOLESALE'} text2={'COLLECTION'} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Bulk flower orders at wholesale prices for your business needs.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {wholesaleProducts.map((item, index) => (
          <ProductItem
            key={index}
            id={item.id}
            image={item.images}
            name={item.name}
            price={item.wholesalePrice || (item.sizes && item.sizes[0]?.wholesalePrice)}
            availabilityType={item.availabilityType}
          />
        ))}
      </div>
    </div>
  );
};

export default WholesaleProducts;