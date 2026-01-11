import React from 'react';
import { useSelector } from 'react-redux';
import { selectCartTotal } from '../store/cartSlice';
import { selectProductsArray } from '../store/productsSlice';
import Title from './Title';

const CartTotal = () => {
  const currency = '$';
  const gstRate = 0.10; // 10% GST (Australian)

  // Get products from Redux store
  const products = useSelector(selectProductsArray);

  // Calculate subtotal
  const subtotal = useSelector((state) => selectCartTotal(state, products));

  // Calculate GST
  const gst = subtotal * gstRate;

  // Calculate total
  const total = subtotal + gst;

  return (
    <div className="w-full">
      <div className="text-2xl mb-4">
        <Title text1={'CART'} text2={'TOTALS'} />
      </div>

      <div className="flex flex-col gap-2 mt-2 text-sm">
        <div className="flex justify-between">
          <p className="text-gray-600">Subtotal</p>
          <p className="font-medium">
            {currency}
            {subtotal.toFixed(2)}
          </p>
        </div>
        <hr />
        <div className="flex justify-between">
          <p className="text-gray-600">GST (10%)</p>
          <p className="font-medium">
            {currency}
            {gst.toFixed(2)}
          </p>
        </div>
        <hr />
        <div className="flex justify-between text-lg font-bold">
          <p>Total</p>
          <p>
            {currency}
            {total.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CartTotal;