import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: {}, // { productId: { size: quantity } } or { productId: { 'no-size': quantity } }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { productId, size, quantity = 1 } = action.payload;
      const sizeKey = size || 'no-size'; // Use 'no-size' for products without sizes

      if (!state.items[productId]) {
        state.items[productId] = {};
      }

      if (state.items[productId][sizeKey]) {
        state.items[productId][sizeKey] += quantity;
      } else {
        state.items[productId][sizeKey] = quantity;
      }
    },

    updateQuantity: (state, action) => {
      const { productId, size, quantity } = action.payload;
      const sizeKey = size || 'no-size';

      if (quantity === 0) {
        // Remove item if quantity is 0
        if (state.items[productId]) {
          delete state.items[productId][sizeKey];
          // If no sizes left for this product, remove the product entry
          if (Object.keys(state.items[productId]).length === 0) {
            delete state.items[productId];
          }
        }
      } else {
        if (state.items[productId]) {
          state.items[productId][sizeKey] = quantity;
        }
      }
    },

    removeFromCart: (state, action) => {
      const { productId, size } = action.payload;
      const sizeKey = size || 'no-size';

      if (state.items[productId]) {
        delete state.items[productId][sizeKey];
        // If no sizes left for this product, remove the product entry
        if (Object.keys(state.items[productId]).length === 0) {
          delete state.items[productId];
        }
      }
    },

    clearCart: (state) => {
      state.items = {};
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;

export const selectCartCount = (state) => {
  let count = 0;
  const items = state.cart.items;
  
  for (const productId in items) {
    for (const size in items[productId]) {
      count += items[productId][size];
    }
  }
  
  return count;
};

export const selectCartTotal = (state, products) => {
  let total = 0;
  const items = state.cart.items;

  for (const productId in items) {
    const product = products.find((p) => p.id === productId || p._id === productId);
    if (product) {
      for (const size in items[productId]) {
        const quantity = items[productId][size];
        let price;

        // Get price based on product category and size
        if (size !== 'no-size' && product.sizes && product.sizes.length > 0) {
          // Product with sizes (bouquet/arrangement)
          const sizeData = product.sizes.find((s) => s.size === size);
          if (sizeData) {
            // Use appropriate price based on availability type
            if (product.availabilityType === 'retail') {
              price = sizeData.retailPrice;
            } else if (product.availabilityType === 'wholesale') {
              price = sizeData.wholesalePrice;
            } else {
              // For 'both', default to retail price
              price = sizeData.retailPrice || sizeData.wholesalePrice;
            }
          } else {
            price = product.retailPrice;
          }
        } else {
          // Product without sizes (stems/bunches)
          if (product.availabilityType === 'retail') {
            price = product.retailPrice;
          } else if (product.availabilityType === 'wholesale') {
            price = product.wholesalePrice;
          } else {
            price = product.retailPrice || product.wholesalePrice;
          }
        }

        total += price * quantity;
      }
    }
  }

  return total;
};

export default cartSlice.reducer;