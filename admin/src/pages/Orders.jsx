import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const backendUrl = 'http://localhost:5000';


const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    startDate: '',
    endDate: '',
  });

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // Build query params
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await axios.get(`${backendUrl}/api/order/all`, { params });

      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Apply filters
  const applyFilters = () => {
    fetchOrders();
  };

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await axios.post(`${backendUrl}/api/order/update-status`, {
        orderId,
        status: newStatus,
      });

      if (response.data.success) {
        toast.success('Order status updated successfully');
        fetchOrders(); // Refresh orders
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Update status error:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      status: '',
      startDate: '',
      endDate: '',
    });
    setTimeout(() => {
      fetchOrders();
    }, 100);
  };

  // // Apply filters
  // const applyFilters = () => {
  //   let filtered = [...orders];

  //   // Filter by status
  //   if (filters.status !== 'all') {
  //     filtered = filtered.filter((order) => order.status === filters.status);
  //   }

  //   // Filter by order type
  //   if (filters.orderType !== 'all') {
  //     filtered = filtered.filter((order) => order.orderType === filters.orderType);
  //   }

  //   setFilteredOrders(filtered);
  // };

  // // Handle filter change
  // const handleFilterChange = (filterName, value) => {
  //   setFilters((prev) => ({
  //     ...prev,
  //     [filterName]: value,
  //   }));
  // };

  
  // Get user type from order
  const getUserType = (order) => {
    if (!order.User) return 'guest';
    return order.User.userType || 'retail';
  };

  // Get user type styling
  const getUserTypeStyle = (userType) => {
    switch (userType) {
      case 'guest':
        return 'bg-gray-100 text-gray-800';
      case 'retail':
        return 'bg-blue-100 text-blue-800';
      case 'wholesale':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'processing':
        return 'bg-blue-100 text-blue-700';
      case 'ready_for_pickup':
        return 'bg-purple-100 text-purple-700';
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // Format status text
  const getStatusText = (status) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // Get order statistics
  const getOrderStats = () => {
    const stats = {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      ready: orders.filter(o => o.status === 'ready_for_pickup').length,
      completed: orders.filter(o => o.status === 'completed').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => sum + parseFloat(order.totalAmount), 0),
    };
    return stats;
  };

  const stats = getOrderStats();

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Management</h1>
        <p className="text-gray-600">View and manage all customer orders</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow">
          <p className="text-sm text-yellow-700">Pending</p>
          <p className="text-2xl font-bold text-yellow-900">{stats.pending}</p>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg shadow">
          <p className="text-sm text-blue-700">Processing</p>
          <p className="text-2xl font-bold text-blue-900">{stats.processing}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <p className="text-sm text-purple-700">Ready</p>
          <p className="text-2xl font-bold text-purple-900">{stats.ready}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <p className="text-sm text-green-700">Completed</p>
          <p className="text-2xl font-bold text-green-900">{stats.completed}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Revenue</p>
          <p className="text-2xl font-bold text-gray-900">
            ${stats.totalRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="ready_for_pickup">Ready for Pickup</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Start Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          {/* End Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex items-end gap-2">
            <button
              onClick={applyFilters}
              className="flex-1 bg-black text-white px-4 py-2 rounded text-sm hover:bg-gray-800"
            >
              Apply
            </button>
            <button
              onClick={resetFilters}
              className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-300"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading orders...</p>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">No orders found</p>
          <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pickup
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    {/* Order Number & Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{order.orderNumber}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(order.orderedAt).toLocaleDateString('en-AU')}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(order.orderedAt).toLocaleTimeString('en-AU', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order.User ? (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.User.firstName} {order.User.lastName}
                          </div>
                          <div className="text-xs text-gray-500">{order.User.email}</div>
                          {order.User.companyName && (
                            <div className="text-xs text-gray-400">{order.User.companyName}</div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.guestName || 'Guest'}
                          </div>
                          <div className="text-xs text-gray-500">{order.guestEmail}</div>
                        </div>
                      )}
                    </td>

                    {/* User Type */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getUserTypeStyle(getUserType(order))}`}>
                        {getUserType(order).charAt(0).toUpperCase() + getUserType(order).slice(1)}
                      </span>
                    </td>

                    {/* Items */}
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {order.items && order.items.length} item(s)
                      </div>
                      <div className="text-xs text-gray-500 max-w-xs truncate">
                        {order.items && order.items.map(item => item.productName).join(', ')}
                      </div>
                    </td>

                    {/* Pickup Info */}
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {new Date(order.pickupDate).toLocaleDateString('en-AU')}
                      </div>
                      {order.pickupTime && (
                        <div className="text-xs text-gray-500">{order.pickupTime}</div>
                      )}
                      {order.pickupLocation && (
                        <div className="text-xs text-gray-400 max-w-xs truncate">
                          {order.pickupLocation.name}
                        </div>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ${parseFloat(order.totalAmount).toFixed(2)}
                      </div>
                      {parseFloat(order.discountAmount) > 0 && (
                        <div className="text-xs text-green-600">
                          -${parseFloat(order.discountAmount).toFixed(2)} discount
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {order.status !== 'cancelled' && order.status !== 'completed' && (
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="border border-gray-300 rounded px-2 py-1 text-xs"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="ready_for_pickup">Ready for Pickup</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      )}
                      {(order.status === 'cancelled' || order.status === 'completed') && (
                        <span className="text-gray-400 text-xs">No actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination info */}
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{orders.length}</span> order(s)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;


//   return (
//     <div>
//       <div className="mb-6">
//         <h3 className="text-2xl font-medium mb-2">Order Management</h3>
//         <p className="text-sm text-gray-600">
//           Total Orders: {filteredOrders.length}
//         </p>
//       </div>

//       {/* Filters */}
//       <div className="flex flex-col sm:flex-row gap-4 mb-6 p-4 bg-white border border-gray-200 rounded">
//         <div className="flex-1">
//           <label className="block text-sm font-medium mb-2">Filter by Status</label>
//           <select
//             onChange={(e) => handleFilterChange('status', e.target.value)}
//             value={filters.status}
//             className="w-full px-3 py-2 border border-gray-300 rounded"
//           >
//             <option value="all">All Statuses</option>
//             <option value="pending">Pending</option>
//             <option value="processing">Processing</option>
//             <option value="ready_for_pickup">Ready for Pickup</option>
//             <option value="completed">Completed</option>
//             <option value="cancelled">Cancelled</option>
//           </select>
//         </div>

//         <div className="flex-1">
//           <label className="block text-sm font-medium mb-2">Filter by Type</label>
//           <select
//             onChange={(e) => handleFilterChange('orderType', e.target.value)}
//             value={filters.orderType}
//             className="w-full px-3 py-2 border border-gray-300 rounded"
//           >
//             <option value="all">All Types</option>
//             <option value="retail">Retail</option>
//             <option value="wholesale">Wholesale</option>
//             <option value="subscription">Subscription</option>
//           </select>
//         </div>

//         <div className="flex items-end">
//           <button
//             onClick={() =>
//               setFilters({ status: 'all', orderType: 'all' })
//             }
//             className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
//           >
//             Clear Filters
//           </button>
//         </div>
//       </div>

//       {/* Orders List */}
//       <div>
//         {filteredOrders.length === 0 ? (
//           <div className="text-center py-10 bg-white border border-gray-200 rounded">
//             <p className="text-gray-500">No orders found</p>
//           </div>
//         ) : (
//           filteredOrders.map((order, index) => (
//             <div
//               key={index}
//               className="grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-xs sm:text-sm text-gray-700 bg-white"
//             >
//               {/* Order Icon */}
//               <div className="flex justify-center">
//                 <svg
//                   className="w-12 h-12 text-gray-400"
//                   fill="none"
//                   stroke="currentColor"
//                   viewBox="0 0 24 24"
//                 >
//                   <path
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                     strokeWidth={2}
//                     d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
//                   />
//                 </svg>
//               </div>

//               {/* Order Details */}
//               <div>
//                 {/* Order Number & Type */}
//                 <div className="mb-3">
//                   <p className="font-bold text-base mb-1">
//                     Order #{order.orderNumber}
//                   </p>
//                   <span
//                     className={`text-xs px-2 py-1 rounded capitalize ${
//                       order.orderType === 'retail'
//                         ? 'bg-blue-100 text-blue-600'
//                         : order.orderType === 'wholesale'
//                         ? 'bg-green-100 text-green-600'
//                         : 'bg-purple-100 text-purple-600'
//                     }`}
//                   >
//                     {order.orderType}
//                   </span>
//                 </div>

//                 {/* Items */}
//                 <div className="mb-3">
//                   <p className="font-medium mb-1">Items:</p>
//                   {order.items && order.items.map((item, itemIndex) => (
//                     <p key={itemIndex} className="py-0.5 text-gray-600">
//                       {item.productName} × {item.quantity}
//                       {item.selectedSize && (
//                         <span className="text-gray-500"> ({item.selectedSize})</span>
//                       )}
//                       {itemIndex !== order.items.length - 1 && ','}
//                     </p>
//                   ))}
//                 </div>

//                 {/* Customer Info */}
//                 {order.User && (
//                   <div className="mb-2">
//                     <p className="font-medium">
//                       {order.User.firstName} {order.User.lastName}
//                     </p>
//                     <p className="text-gray-500">{order.User.email}</p>
//                     {order.User.companyName && (
//                       <p className="text-gray-500">{order.User.companyName}</p>
//                     )}
//                   </div>
//                 )}

//                 {/* Guest Order */}
//                 {order.isGuestOrder && (
//                   <div className="mb-2">
//                     <p className="font-medium">{order.guestName}</p>
//                     <p className="text-gray-500">{order.guestEmail}</p>
//                     <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
//                       Guest Order
//                     </span>
//                   </div>
//                 )}

//                 {/* Pickup Details */}
//                 {order.pickupLocation && (
//                   <div className="mt-3 p-2 bg-gray-50 rounded">
//                     <p className="font-medium text-xs mb-1">Pickup Details:</p>
//                     <p className="text-xs">{order.pickupLocation.name}</p>
//                     <p className="text-xs text-gray-500">
//                       {order.pickupLocation.streetAddress}
//                     </p>
//                     <p className="text-xs text-gray-500 mt-1">
//                       Date: {new Date(order.pickupDate).toLocaleDateString('en-AU')}
//                       {order.pickupTime && ` at ${order.pickupTime}`}
//                     </p>
//                   </div>
//                 )}

//                 {/* Delivery Notes */}
//                 {order.deliveryNotes && (
//                   <div className="mt-2">
//                     <p className="text-xs text-gray-500">
//                       <span className="font-medium">Notes:</span> {order.deliveryNotes}
//                     </p>
//                   </div>
//                 )}
//               </div>

//               {/* Order Stats */}
//               <div>
//                 <p className="text-sm sm:text-base mb-2">
//                   Items: {order.items ? order.items.length : 0}
//                 </p>
//                 <p className="text-xs text-gray-500 mb-1">
//                   Ordered: {formatDate(order.orderedAt)}
//                 </p>
//                 {order.readyAt && (
//                   <p className="text-xs text-gray-500 mb-1">
//                     Ready: {formatDate(order.readyAt)}
//                   </p>
//                 )}
//                 {order.completedAt && (
//                   <p className="text-xs text-gray-500">
//                     Completed: {formatDate(order.completedAt)}
//                   </p>
//                 )}
//               </div>

//               {/* Amount */}
//               <div>
//                 <p className="text-sm sm:text-base font-bold mb-2">
//                   {currency}
//                   {parseFloat(order.totalAmount).toFixed(2)}
//                 </p>
//                 <p className="text-xs text-gray-500">
//                   GST: {currency}
//                   {parseFloat(order.gstAmount).toFixed(2)}
//                 </p>
//                 {parseFloat(order.discountAmount) > 0 && (
//                   <p className="text-xs text-green-600">
//                     Discount: -{currency}
//                     {parseFloat(order.discountAmount).toFixed(2)}
//                   </p>
//                 )}
//               </div>

//               {/* Status & Actions */}
//               <div>
//                 {/* Current Status */}
//                 <div className="mb-3">
//                   <span
//                     className={`text-xs px-3 py-1 rounded font-medium ${getStatusColor(
//                       order.status
//                     )}`}
//                   >
//                     {formatStatus(order.status)}
//                   </span>
//                 </div>

//                 {/* Status Update Dropdown */}
//                 <select
//                   onChange={(e) => updateOrderStatus(order.id, e.target.value)}
//                   value={order.status}
//                   className="w-full p-2 text-xs border border-gray-300 rounded font-medium"
//                 >
//                   <option value="pending">Pending</option>
//                   <option value="processing">Processing</option>
//                   <option value="ready_for_pickup">Ready for Pickup</option>
//                   <option value="completed">Completed</option>
//                   <option value="cancelled">Cancelled</option>
//                 </select>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

//       {/* Summary Statistics */}
//       {filteredOrders.length > 0 && (
//         <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
//           <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
//             <p className="text-xs text-gray-600 mb-1">Pending</p>
//             <p className="text-2xl font-bold text-yellow-700">
//               {filteredOrders.filter((o) => o.status === 'pending').length}
//             </p>
//           </div>
//           <div className="p-4 bg-blue-50 border border-blue-200 rounded">
//             <p className="text-xs text-gray-600 mb-1">Processing</p>
//             <p className="text-2xl font-bold text-blue-700">
//               {filteredOrders.filter((o) => o.status === 'processing').length}
//             </p>
//           </div>
//           <div className="p-4 bg-purple-50 border border-purple-200 rounded">
//             <p className="text-xs text-gray-600 mb-1">Ready</p>
//             <p className="text-2xl font-bold text-purple-700">
//               {filteredOrders.filter((o) => o.status === 'ready_for_pickup').length}
//             </p>
//           </div>
//           <div className="p-4 bg-green-50 border border-green-200 rounded">
//             <p className="text-xs text-gray-600 mb-1">Completed</p>
//             <p className="text-2xl font-bold text-green-700">
//               {filteredOrders.filter((o) => o.status === 'completed').length}
//             </p>
//           </div>
//           <div className="p-4 bg-red-50 border border-red-200 rounded">
//             <p className="text-xs text-gray-600 mb-1">Cancelled</p>
//             <p className="text-2xl font-bold text-red-700">
//               {filteredOrders.filter((o) => o.status === 'cancelled').length}
//             </p>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };


// import React from 'react'
// import { useEffect } from 'react'
// import { useState } from 'react'
// import axios from 'axios'
// import { backendUrl, currency } from '../App'
// import { toast } from 'react-toastify'
// import { assets } from '../assets/assets.js'

// const Orders = ({ token }) => {

//   const [orders, setOrders] = useState([])

//   const fetchAllOrders = async () => {

//     if (!token) {
//       return null
//     }

//     try {
//       const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } })

//       if (response.data.success) {
//         setOrders(response.data.orders)

//       } else {
//         toast.error(response.data.message)
//       }


//     } catch (error) {
//       toast.error(error.message)
//     }

//   }

//   const statusHandler = async ( event, orderId ) => {
//     try {
//       const response = await axios.post(backendUrl + '/api/order/status', {orderId, status: event.target.value}, {headers: {token}})

//       if (response.data.success) {
//         await fetchAllOrders()
//       }

//     } catch (error) {
//       console.log(error);
//       toast.error(response.data.message)
//     }
//   }

//   useEffect(() => {
//     fetchAllOrders()
//   }, [token])


//   return (
//     <div>
//       <h3>Order Page</h3>
//       <div>
//         {
//           orders.map((order, index) => (
//             <div className='grid grid-cols-1 sm:grid-cols-[0.5fr_2fr_1fr] lg:grid-cols-[0.5fr_2fr_1fr_1fr_1fr] gap-3 items-start border-2 border-gray-200 p-5 md:p-8 my-3 md:my-4 text-sm text-gray-700' key={index}>
//               <img className='w-12' src={assets.parcel_icon} alt="" />
//               <div>
//                 <div>
//                   {order.items.map((item, index) => {
//                     if (index === order.items.length - 1) {
//                       return <p className='py-0.5' key={index}> {item.name} X {item.quantity} <span>{item.size}</span></p>
//                     } else {
//                       return <p className='py-0.5' key={index}> {item.name} X {item.quantity} <span>{item.size},</span></p>

//                     }
//                   })}
//                 </div>
//                 <p className='mt-3 mb-2 font-medium'>{order.address.firstName + " " + order.address.lastName} </p>
//                 <div>
//                   <p>{order.address.street + ','}</p>
//                   <p>{order.address.city + ', ' + order.address.state + ', ' + order.address.country + ', ' + order.address.zipcode}</p>
//                 </div>
//                 <p>{order.address.phone}</p>
//               </div>
//               <div>
//                 <p className='text-sm sm:text-[15px]'>Items: {order.items.length}</p>
//                 <p className='mt-3'>Method: {order.paymentMethod}</p>
//                 <p>Payment: { order.payment ? "Done" : "pending"}</p>
//                 <p>Date: {new Date(order.date).toLocaleDateString()}</p>
//               </div>
//               <p className='text-sm sm:text-[15x]'>{currency}{order.amount}</p>
//               <select onChange={(event) => statusHandler( event, order._id)} value={order.status} className='p-2 font-semibold'>
//                 <option value="Order Placed">Order Placed</option>
//                 <option value="Packing">Packing</option>
//                 <option value="Shipped">Shipped</option>
//                 <option value="Out for Delivery">Out For Delivery</option>
//                 <option value="Delivered">Delivered</option>
//               </select>
//             </div>
//           ))
//         }
//       </div>
//     </div>
//   )
// }

// export default Orders
