import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const UserSubscription = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  const token = localStorage.getItem('token');

  // Fetch user subscriptions
  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const config = token ? { headers: { token } } : {};
      const response = await axios.get(
        backendUrl + '/api/subscription/user-subscriptions',
        config
      );

      if (response.data.success) {
        setSubscriptions(response.data.subscriptions);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  // Pause subscription
  const pauseSubscription = async (subscriptionId) => {
    if (!window.confirm('Are you sure you want to pause this subscription?')) {
      return;
    }

    try {
      const config = token ? { headers: { token } } : {};
      const response = await axios.post(
        backendUrl + '/api/subscription/pause',
        { subscriptionId },
        config
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchSubscriptions();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to pause subscription');
    }
  };

  // Resume subscription
  const resumeSubscription = async (subscriptionId) => {
    try {
      const config = token ? { headers: { token } } : {};
      const response = await axios.post(
        backendUrl + '/api/subscription/resume',
        { subscriptionId },
        config
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchSubscriptions();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to resume subscription');
    }
  };

  // Cancel subscription
  const cancelSubscription = async (subscriptionId) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this subscription? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      const config = token ? { headers: { token } } : {};
      const response = await axios.post(
        backendUrl + '/api/subscription/cancel',
        { subscriptionId },
        config
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchSubscriptions();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error('Failed to cancel subscription');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Format frequency
  const formatFrequency = (freq) => {
    switch (freq) {
      case 'weekly':
        return 'Weekly';
      case 'biweekly':
        return 'Bi-weekly';
      case 'monthly':
        return 'Monthly';
      case 'quarterly':
        return 'Quarterly';
      default:
        return freq;
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-600';
      case 'paused':
        return 'bg-yellow-100 text-yellow-600';
      case 'cancelled':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your subscriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-medium text-gray-900">My Subscriptions</h1>
          <p className="mt-2 text-gray-600">
            Manage your active subscriptions and view subscription history
          </p>
        </div>

        {/* Subscriptions List */}
        {subscriptions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              No subscriptions yet
            </h3>
            <p className="mt-1 text-gray-500">
              Get started by subscribing to one of our flower plans
            </p>
            <div className="mt-6">
              <a
                href="/subscriptions"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-black hover:bg-gray-800"
              >
                View Subscription Plans
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {subscriptions.map((subscription) => (
              <div
                key={subscription.id}
                className="bg-white rounded-lg shadow-sm overflow-hidden"
              >
                <div className="p-6">
                  {/* Subscription Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                    <div>
                      <h2 className="text-xl font-medium text-gray-900">
                        {subscription.plan.name}
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatFrequency(subscription.plan.frequency)} delivery
                      </p>
                    </div>
                    <div className="mt-4 sm:mt-0">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          subscription.status
                        )}`}
                      >
                        {subscription.status.charAt(0).toUpperCase() +
                          subscription.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Subscription Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Price</p>
                        <p className="mt-1 text-lg font-medium text-gray-900">
                          ${parseFloat(subscription.plan.price).toFixed(2)} per{' '}
                          {subscription.plan.frequency === 'weekly'
                            ? 'week'
                            : subscription.plan.frequency === 'biweekly'
                            ? 'two weeks'
                            : subscription.plan.frequency === 'monthly'
                            ? 'month'
                            : 'quarter'}
                        </p>
                      </div>

                      {subscription.plan.discountPercentage > 0 && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Discount on Orders
                          </p>
                          <p className="mt-1 text-lg font-medium text-green-600">
                            {parseFloat(subscription.plan.discountPercentage).toFixed(
                              0
                            )}
                            % off all orders
                          </p>
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Started On
                        </p>
                        <p className="mt-1 text-gray-900">
                          {formatDate(subscription.startDate)}
                        </p>
                      </div>

                      {subscription.status === 'active' && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Next Delivery
                          </p>
                          <p className="mt-1 text-gray-900">
                            {formatDate(subscription.nextDeliveryDate)}
                          </p>
                        </div>
                      )}

                      {subscription.status === 'cancelled' &&
                        subscription.endDate && (
                          <div>
                            <p className="text-sm font-medium text-gray-500">
                              Cancelled On
                            </p>
                            <p className="mt-1 text-gray-900">
                              {formatDate(subscription.endDate)}
                            </p>
                          </div>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="space-y-4">
                      {/* Pickup Location */}
                      {subscription.pickupLocation && (
                        <div>
                          <p className="text-sm font-medium text-gray-500">
                            Pickup Location
                          </p>
                          <div className="mt-1">
                            <p className="font-medium text-gray-900">
                              {subscription.pickupLocation.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {subscription.pickupLocation.streetAddress}
                            </p>
                            <p className="text-sm text-gray-600">
                              {subscription.pickupLocation.suburb},{' '}
                              {subscription.pickupLocation.state}{' '}
                              {subscription.pickupLocation.postcode}
                            </p>
                            {subscription.pickupLocation.contactPhone && (
                              <p className="text-sm text-gray-600 mt-1">
                                📞 {subscription.pickupLocation.contactPhone}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Plan Features */}
                      {subscription.plan.features &&
                        subscription.plan.features.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-gray-500 mb-2">
                              Included Features
                            </p>
                            <ul className="space-y-1">
                              {subscription.plan.features
                                .slice(0, 4)
                                .map((feature, index) => (
                                  <li
                                    key={index}
                                    className="flex items-start text-sm text-gray-600"
                                  >
                                    <span className="text-green-600 mr-2">✓</span>
                                    <span>{feature}</span>
                                  </li>
                                ))}
                              {subscription.plan.features.length > 4 && (
                                <li className="text-sm text-gray-500 italic">
                                  +{subscription.plan.features.length - 4} more
                                  features
                                </li>
                              )}
                            </ul>
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 pt-6 border-t border-gray-200 flex flex-wrap gap-3">
                    {subscription.status === 'active' && (
                      <>
                        <button
                          onClick={() => pauseSubscription(subscription.id)}
                          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          Pause Subscription
                        </button>
                        <button
                          onClick={() => cancelSubscription(subscription.id)}
                          className="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Cancel Subscription
                        </button>
                      </>
                    )}

                    {subscription.status === 'paused' && (
                      <>
                        <button
                          onClick={() => resumeSubscription(subscription.id)}
                          className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800"
                        >
                          Resume Subscription
                        </button>
                        <button
                          onClick={() => cancelSubscription(subscription.id)}
                          className="px-4 py-2 border border-red-300 rounded-md text-sm font-medium text-red-700 hover:bg-red-50"
                        >
                          Cancel Subscription
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Need Help?
          </h3>
          <p className="text-gray-600 text-sm mb-4">
            Have questions about your subscription? We're here to help!
          </p>
          <div className="flex flex-wrap gap-4">
            <a
              href="/contact"
              className="inline-flex items-center text-sm font-medium text-gray-900 hover:text-gray-700"
            >
              Contact Support
              <svg
                className="ml-2 w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </a>
            <a
              href="/subscriptions"
              className="inline-flex items-center text-sm font-medium text-gray-900 hover:text-gray-700"
            >
              View All Plans
              <svg
                className="ml-2 w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSubscription;