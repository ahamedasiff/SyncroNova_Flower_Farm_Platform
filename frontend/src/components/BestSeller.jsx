import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import Title from './Title';
import ProductItem from './ProductItem';

const backendUrl = 'http://localhost:5000';

const BestSeller = () => {
  const [bestSeller, setBestSeller] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchBestSellers();
  }, []);

  const fetchBestSellers = async () => {
    try {
      setLoading(true)
      const response = await axios.get(backendUrl + '/api/product/list', {
        params: { bestSeller: true}
      })

      if (response.data.success) {
        setBestSeller(response.data.products.slice(0, 5));
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
        console.error('Fetch bestsellers error:', error);
        toast.error('Failed to load bestsellers');
    } finally {
        setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="my-10">
        <div className="text-center py-8 text-3xl">
          <Title text1={'BEST'} text2={'SELLERS'} />
        </div>
        <div className="text-center py-10 text-gray-500">
          Loading bestsellers...
        </div>
      </div>
    );
  }

  if (bestSeller.length === 0) {
    return null;
  }

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title text1={'BEST'} text2={'SELLERS'} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Discover our top-selling products that customers love.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {bestSeller.map((item, index) => {
          // Determine which price to show based on product's availability type
          let displayPrice;
          if (item.availabilityType === 'wholesale') {
            displayPrice = item.wholesalePrice || (item.sizes && item.sizes[0]?.wholesalePrice);
          } else if (item.availabilityType === 'retail') {
            displayPrice = item.retailPrice || (item.sizes && item.sizes[0]?.retailPrice);
          } else if (item.availabilityType === 'both') {
            // For products with both, show retail price by default
            displayPrice = item.retailPrice || (item.sizes && item.sizes[0]?.retailPrice);
          } else {
            // Fallback - try retail first, then wholesale
            displayPrice = item.retailPrice || (item.sizes && item.sizes[0]?.retailPrice) ||
                          item.wholesalePrice || (item.sizes && item.sizes[0]?.wholesalePrice);
          }

          return (
            <ProductItem
              key={index}
              id={item.id}
              image={item.images}
              name={item.name}
              price={displayPrice}
              availabilityType={item.availabilityType}
            />
          );
        })}
      </div>
    </div>
  );
};

export default BestSeller;