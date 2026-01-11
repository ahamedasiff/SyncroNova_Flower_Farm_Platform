import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import Title from '../components/Title';
import ProductItem from '../components/ProductItem';
import { assets } from '../assets/assets';
import { ShopContxt } from '../context/ShopContext';

const backendUrl = 'http://localhost:5000';

const Collection = () => {
  const { search, setSearch } = useContext(ShopContxt);
  const [showFilters, setShowFilters] = useState(false);
  const [products, setProducts] = useState([]);
  const [filterProducts, setFilterProducts] = useState([]);
  const [availabilityType, setAvailabilityType] = useState([]);
  const [category, setCategory] = useState([]);
  const [sortType, setSortType] = useState('relevant');
  const [loading, setLoading] = useState(true);

  //Fetch all products from backend
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + '/api/product/list');

      if (response.data.success) {
        setProducts(response.data.products);
        setFilterProducts(response.data.products);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch products error:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts()
  }, [])

  const toggleAvailabilityType = (e) => {
    if (availabilityType.includes(e.target.value)) {
      setAvailabilityType((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setAvailabilityType((prev) => [...prev, e.target.value]);
    }
  };

  const toggleCategory = (e) => {
    if (category.includes(e.target.value)) {
      setCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setCategory((prev) => [...prev, e.target.value]);
    }
  };

  const applyFilters = () => {
    let productsCopy = products.slice();

    // Search filter
    if (search) {
      productsCopy = productsCopy.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Category filter
    if (category.length > 0) {
      productsCopy = productsCopy.filter((product) =>
        category.includes(product.category)
      );
    }

    // Availability type filter
    if (availabilityType.length > 0) {
      productsCopy = productsCopy.filter((product) => {
        // If both retail and wholesale are selected, show 'both' products
        if (product.availabilityType === 'both') {
          return availabilityType.includes('retail') && availabilityType.includes('wholesale');
        }
        // Otherwise, only show products that match the selected availability type
        return availabilityType.includes(product.availabilityType);
      });
    }

    setFilterProducts(productsCopy);
  };

  const sortProducts = () => {
    let fpCopy = filterProducts.slice();

    // Helper function to get price based on product and filter
    const getPrice = (product) => {
      if (availabilityType.includes('wholesale') && !availabilityType.includes('retail')) {
        return product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice) || 0;
      } else if (availabilityType.includes('retail') && !availabilityType.includes('wholesale')) {
        return product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice) || 0;
      } else {
        // No filter or both filters - use product's availability type
        if (product.availabilityType === 'wholesale') {
          return product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice) || 0;
        } else if (product.availabilityType === 'retail' || product.availabilityType === 'both') {
          return product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice) || 0;
        } else {
          return product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice) ||
                 product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice) || 0;
        }
      }
    };

    switch (sortType) {
      case 'low-high':
        setFilterProducts(
          fpCopy.sort((a, b) => {
            const priceA = getPrice(a);
            const priceB = getPrice(b);
            return priceA - priceB;
          })
        );
        break;

      case 'high-low':
        setFilterProducts(
          fpCopy.sort((a, b) => {
            const priceA = getPrice(a);
            const priceB = getPrice(b);
            return priceB - priceA;
          })
        );
        break;

      default:
        applyFilters();
        break;
    }
  };

  useEffect(() => {
    if (products.length > 0) {
      applyFilters();
    }  }, [availabilityType, category, search, products]);

  useEffect(() => {
    if (filterProducts.length > 0) {
      sortProducts();
    }
  }, [sortType]);
  
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:gap-6 md:gap-10 pt-10 border-t px-4 md:px-6 lg:px-0">
      {/* Filter options */}
      <div className="w-full sm:min-w-52 sm:max-w-52 md:min-w-60 md:max-w-60">
        <p
          onClick={() => setShowFilters(!showFilters)}
          className="my-2 text-xl flex items-center cursor-pointer gap-2 uppercase tracking-wider"
        >
          FILTERS
          <img
            className={`h-3 sm:hidden ${showFilters ? 'rotate-90' : ''}`}
            src={assets.dropdown_icon}
            alt=""
          />
        </p>

        {/* Category Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 mt-6 ${
            showFilters ? '' : 'hidden'
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">CATEGORY</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'bouquet'}
                onChange={toggleCategory}
              />
              Bouquet
            </p>
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'stems'}
                onChange={toggleCategory}
              />
              Stems
            </p>
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'bunches'}
                onChange={toggleCategory}
              />
              Bunches
            </p>
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'arrangement'}
                onChange={toggleCategory}
              />
              Arrangement
            </p>
          </div>
        </div>

        {/* Availability Type Filter */}
        <div
          className={`border border-gray-300 pl-5 py-3 mt-6 ${
            showFilters ? '' : 'hidden'
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">AVAILABILITY</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'retail'}
                onChange={toggleAvailabilityType}
              />
              Retail
            </p>
            <p className="flex gap-2">
              <input
                type="checkbox"
                className="w-3"
                value={'wholesale'}
                onChange={toggleAvailabilityType}
              />
              Wholesale
            </p>
          </div>
        </div>

      </div>

      {/* Right Side - Products */}
      <div className="flex-1">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4 text-base sm:text-xl md:text-2xl mb-4">
          <Title text1={'FLOWER'} text2={'COLLECTION'} />
          {/* Sort */}
          <select
            onChange={(e) => setSortType(e.target.value)}
            className="border-2 border-gray-300 text-xs sm:text-sm px-2 sm:px-2.5 md:px-3 py-2 outline-none w-full sm:w-auto min-w-[160px] sm:min-w-[180px]"
          >
            <option value="relevant">Sort by: Relevant</option>
            <option value="low-high">Sort by: Low to High</option>
            <option value="high-low">Sort by: High to Low</option>
          </select>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5 md:gap-4 gap-y-4 md:gap-y-5 lg:gap-y-6">
          {filterProducts.length > 0 ? (
            filterProducts.map((product, index) => {
              // Determine which price to show based on availability filter and product type
              let displayPrice;

              if (availabilityType.includes('wholesale') && !availabilityType.includes('retail')) {
                // Only wholesale filter is selected - show wholesale price
                displayPrice = product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice);
              } else if (availabilityType.includes('retail') && !availabilityType.includes('wholesale')) {
                // Only retail filter is selected - show retail price
                displayPrice = product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice);
              } else {
                // No filter selected or both filters selected - show price based on product's availability
                if (product.availabilityType === 'wholesale') {
                  displayPrice = product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice);
                } else if (product.availabilityType === 'retail') {
                  displayPrice = product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice);
                } else if (product.availabilityType === 'both') {
                  // For products with both, show retail price by default
                  displayPrice = product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice);
                } else {
                  // Fallback - try retail first, then wholesale
                  displayPrice = product.retailPrice || (product.sizes && product.sizes[0]?.retailPrice) ||
                                product.wholesalePrice || (product.sizes && product.sizes[0]?.wholesalePrice);
                }
              }

              return (
                <ProductItem
                  key={index}
                  name={product.name}
                  id={product._id || product.id}
                  price={displayPrice}
                  image={product.images}
                />
              );
            })
          ) : (
            <div className="col-span-full text-center py-10 text-gray-500">
              No flowers found. Try adjusting your filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collection;

{/* 
  
in this file it is not propelry styled to be responsive
I'll read the Collection.jsx file to see the current styling and identify responsiveness issues.

Read f:\SyncroNova\frontend\src\pages\Collection.jsx
I can see several responsiveness issues in the Collection.jsx file. Let me identify and fix them:

Current Issues:

Filter sidebar (line 105): min-w-60 can cause horizontal overflow on small screens
Title and Sort section (line 198): Title might wrap awkwardly, and sort dropdown could be too small on mobile
Sort dropdown (line 203): Fixed padding might not scale well
Grid gaps: Could be better optimized for different screen sizes
Let me fix these responsiveness issues:

Edit f:\SyncroNova\frontend\src\pages\Collection.jsx
Modified
Edit f:\SyncroNova\frontend\src\pages\Collection.jsx
Modified
Edit f:\SyncroNova\frontend\src\pages\Collection.jsx
Modified
Perfect! I've made the Collection.jsx file fully responsive. Here are the improvements:

Changes Made:
1. Container (line 103)
Added horizontal padding: px-4 sm:px-0 to prevent content from touching screen edges on mobile
2. Filter Sidebar (line 105)
Changed from min-w-60 to w-full sm:min-w-60 sm:max-w-60
Now takes full width on mobile, fixed width on larger screens
Prevents horizontal overflow issues
3. Title & Sort Section (line 198)
Changed layout from flex to flex flex-col sm:flex-row
Stacks vertically on mobile, horizontal on larger screens
Added proper alignment: items-start sm:items-center
Added gap spacing: gap-3 sm:gap-0
4. Sort Dropdown (line 203)
Responsive text size: text-xs sm:text-sm
Responsive padding: px-2 sm:px-3
Width adapts: w-full sm:w-auto (full width on mobile, auto on desktop)
5. Products Grid (line 212)
Better breakpoint: grid-cols-2 md:grid-cols-3 lg:grid-cols-4
Responsive gaps: gap-3 sm:gap-4 and gap-y-4 sm:gap-y-6
Tighter spacing on mobile for better use of space
The page is now fully responsive across all device sizes from mobile to desktop!


*/}

{/*
  Changes Made:
1. Main Container (Collection.jsx:103)
Added md: breakpoint for gap: sm:gap-6 md:gap-10 (better spacing on tablets)
Added md:px-6 for medium screens to have appropriate padding between mobile and desktop
2. Filter Sidebar (Collection.jsx:105)
Added medium screen sizing: sm:min-w-52 sm:max-w-52 md:min-w-60 md:max-w-60
Sidebar is now slightly narrower on small tablets, then expands on medium+ screens
3. Title & Sort Section (Collection.jsx:198)
Progressive text sizing: text-base sm:text-xl md:text-2xl
Better gap spacing: gap-3 md:gap-4
4. Sort Dropdown (Collection.jsx:203)
Refined padding: px-2 sm:px-2.5 md:px-3 (smooth transition across screen sizes)
Added min-width to prevent dropdown from being too narrow: min-w-[160px] sm:min-w-[180px]
5. Products Grid (Collection.jsx:212)
Gradual gap increase: gap-3 sm:gap-3.5 md:gap-4
Vertical gaps: gap-y-4 md:gap-y-5 lg:gap-y-6
Better spacing progression for medium screens
The page now has smooth responsive behavior across all screen sizes:

Mobile (< 640px): Stacked layout, full-width elements
Small tablets (640px - 768px): Side-by-side with compact spacing
Medium tablets (768px - 1024px): Optimized spacing and 3-column grid
Desktop (> 1024px): Full spacing and 4-column grid
  */}