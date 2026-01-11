import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const backendUrl = 'http://localhost:5000';

const ListUserSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
  });

  // Fetch all subscriptions
  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      
      // Build query params
      const params = {};
      if (filters.status) params.status = filters.status;

      const response = await axios.get(`${backendUrl}/api/subscription/all`, { params });

      if (response.data.success) {
        setSubscriptions(response.data.subscriptions);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch subscriptions error:', error);
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  // Handle filter change
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Apply filters
  const applyFilters = () => {
    fetchSubscriptions();
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({ status: '' });
    setTimeout(() => {
      fetchSubscriptions();
    }, 100);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Format status text
  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Get frequency label
  const getFrequencyLabel = (frequency) => {
    const labels = {
      weekly: 'Weekly',
      biweekly: 'Bi-weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly'
    };
    return labels[frequency] || frequency;
  };

  // Get subscription statistics
  const getSubscriptionStats = () => {
    const stats = {
      total: subscriptions.length,
      active: subscriptions.filter(s => s.status === 'active').length,
      paused: subscriptions.filter(s => s.status === 'paused').length,
      cancelled: subscriptions.filter(s => s.status === 'cancelled').length,
      expired: subscriptions.filter(s => s.status === 'expired').length,
      monthlyRevenue: subscriptions
        .filter(s => s.status === 'active')
        .reduce((sum, sub) => sum + parseFloat(sub.plan?.price || 0), 0),
    };
    return stats;
  };

  const stats = getSubscriptionStats();

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription Management</h1>
        <p className="text-gray-600">View and manage all user subscriptions</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-600">Total Subscriptions</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow">
          <p className="text-sm text-green-700">Active</p>
          <p className="text-2xl font-bold text-green-900">{stats.active}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow">
          <p className="text-sm text-yellow-700">Paused</p>
          <p className="text-2xl font-bold text-yellow-900">{stats.paused}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg shadow">
          <p className="text-sm text-red-700">Cancelled</p>
          <p className="text-2xl font-bold text-red-900">{stats.cancelled}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow">
          <p className="text-sm text-purple-700">Monthly Revenue</p>
          <p className="text-2xl font-bold text-purple-900">
            ${stats.monthlyRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="flex gap-4 items-end">
          {/* Status Filter */}
          <div className="flex-1">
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
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={applyFilters}
              className="bg-black text-white px-6 py-2 rounded text-sm hover:bg-gray-800"
            >
              Apply
            </button>
            <button
              onClick={resetFilters}
              className="bg-gray-200 text-gray-700 px-6 py-2 rounded text-sm hover:bg-gray-300"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Subscriptions Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading subscriptions...</p>
          </div>
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 text-lg">No subscriptions found</p>
          <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Frequency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Pickup Location
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Next Delivery
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id} className="hover:bg-gray-50">
                    {/* Customer */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {subscription.user ? (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {subscription.user.firstName} {subscription.user.lastName}
                          </div>
                          <div className="text-xs text-gray-500">{subscription.user.email}</div>
                          {subscription.user.companyName && (
                            <div className="text-xs text-gray-400">{subscription.user.companyName}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">N/A</span>
                      )}
                    </td>

                    {/* Plan */}
                    <td className="px-6 py-4">
                      {subscription.plan ? (
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {subscription.plan.name}
                          </div>
                          {subscription.plan.description && (
                            <div className="text-xs text-gray-500 max-w-xs truncate">
                              {subscription.plan.description}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">N/A</span>
                      )}
                    </td>

                    {/* Frequency */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {subscription.plan ? getFrequencyLabel(subscription.plan.frequency) : 'N/A'}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ${subscription.plan ? parseFloat(subscription.plan.price).toFixed(2) : '0.00'}
                      </div>
                      {subscription.plan && subscription.plan.discountPercentage > 0 && (
                        <div className="text-xs text-green-600">
                          {subscription.plan.discountPercentage}% discount
                        </div>
                      )}
                    </td>

                    {/* Pickup Location */}
                    <td className="px-6 py-4">
                      {subscription.pickupLocation ? (
                        <div>
                          <div className="text-sm text-gray-900">
                            {subscription.pickupLocation.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {subscription.pickupLocation.suburb}, {subscription.pickupLocation.state}
                          </div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">Not set</span>
                      )}
                    </td>

                    {/* Start Date */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(subscription.startDate).toLocaleDateString('en-AU')}
                      </div>
                      <div className="text-xs text-gray-500">
                        {subscription.createdAt && new Date(subscription.createdAt).toLocaleDateString('en-AU')}
                      </div>
                    </td>

                    {/* Next Delivery */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {subscription.nextDeliveryDate ? (
                        <div className="text-sm text-gray-900">
                          {new Date(subscription.nextDeliveryDate).toLocaleDateString('en-AU')}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">N/A</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(subscription.status)}`}>
                        {getStatusText(subscription.status)}
                      </span>
                      {subscription.status === 'cancelled' && subscription.endDate && (
                        <div className="text-xs text-gray-500 mt-1">
                          Ended: {new Date(subscription.endDate).toLocaleDateString('en-AU')}
                        </div>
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
              Showing <span className="font-medium">{subscriptions.length}</span> subscription(s)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListUserSubscriptions;