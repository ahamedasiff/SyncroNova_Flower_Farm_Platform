import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Title from './Title';
import ProductItem from './ProductItem';

const backendUrl = 'http://localhost:5000';

const RelatedProduct = ({ category, currentProductId }) => {
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (category) {
      fetchRelatedProducts();
    }
  }, [category, currentProductId]);

  const fetchRelatedProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + '/api/product/list', {
        params: { category: category }
      });

      if (response.data.success) {
        // Filter out the current product and limit to 4 items
        const filtered = response.data.products.filter(
          (product) => product.id !== currentProductId
        );
        setRelatedProducts(filtered.slice(0, 4));
      }
    } catch (error) {
      console.error('Fetch related products error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="my-24">
        <div className="text-center text-3xl py-2">
          <Title text1={'RELATED'} text2={'PRODUCTS'} />
        </div>
        <div className="text-center py-10 text-gray-500">
          Loading related products...
        </div>
      </div>
    );
  }

  if (relatedProducts.length === 0) {
    return null;
  }

  return (
    <div className="my-24">
      <div className="text-center text-3xl py-2">
        <Title text1={'RELATED'} text2={'PRODUCTS'} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 gap-y-6 mt-8">
        {relatedProducts.map((item, index) => {
          // Determine price based on category and availability type
          let displayPrice = 0;

          if (item.category === 'bouquet' || item.category === 'arrangement') {
            // For arrangements and bouquets, get price from first size
            if (item.sizes && item.sizes.length > 0) {
              const firstSize = item.sizes[0];
              if (item.availabilityType === 'retail') {
                displayPrice = firstSize.retailPrice || 0;
              } else if (item.availabilityType === 'wholesale') {
                displayPrice = firstSize.wholesalePrice || 0;
              } else if (item.availabilityType === 'both') {
                displayPrice = firstSize.retailPrice || firstSize.wholesalePrice || 0;
              } else {
                displayPrice = firstSize.retailPrice || firstSize.wholesalePrice || 0;
              }
            }
          } else {
            // For stems and bunches, use direct price
            if (item.availabilityType === 'retail') {
              displayPrice = item.retailPrice || 0;
            } else if (item.availabilityType === 'wholesale') {
              displayPrice = item.wholesalePrice || 0;
            } else if (item.availabilityType === 'both') {
              displayPrice = item.retailPrice || item.wholesalePrice || 0;
            } else {
              displayPrice = item.retailPrice || item.wholesalePrice || 0;
            }
          }

          return (
            <ProductItem
              key={index}
              id={item.id}
              name={item.name}
              price={displayPrice}
              image={item.images}
            />
          );
        })}
      </div>
    </div>
  );
};

export default RelatedProduct;