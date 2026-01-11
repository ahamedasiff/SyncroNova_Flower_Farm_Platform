import { createSlice, createSelector } from '@reduxjs/toolkit';

const initialState = {
  items: {}, // { productId: productData }
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProduct: (state, action) => {
      const product = action.payload;
      state.items[product.id] = product;
    },
    setProducts: (state, action) => {
      const products = action.payload;
      products.forEach(product => {
        state.items[product.id] = product;
      });
    },
    clearProducts: (state) => {
      state.items = {};
    },
  },
});

export const { setProduct, setProducts, clearProducts } = productsSlice.actions;

// Selectors
export const selectAllProducts = (state) => state.products.items;

export const selectProductById = (state, productId) => state.products.items[productId];

// Memoized selector to prevent unnecessary re-renders
export const selectProductsArray = createSelector(
  [selectAllProducts],
  (items) => Object.values(items)
);

export default productsSlice.reducer;
