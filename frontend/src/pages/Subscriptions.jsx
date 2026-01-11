import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const Subscriptions = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [userSubscriptions, setUserSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Fetch subscription plans
      const plansResponse = await axios.get(backendUrl + '/api/subscription/plans');

      if (plansResponse.data.success) {
        setPlans(plansResponse.data.plans);
      } else {
        toast.error(plansResponse.data.message);
      }

      // Fetch user's active subscriptions if logged in
      if (token) {
        try {
          const subsResponse = await axios.get(
            backendUrl + '/api/subscription/user-subscriptions',
            { headers: { token } }
          );

          if (subsResponse.data.success) {
            // Filter for active and paused subscriptions only
            const activeSubscriptions = subsResponse.data.subscriptions.filter(
              sub => sub.status === 'active' || sub.status === 'paused'
            );
            setUserSubscriptions(activeSubscriptions);
          }
        } catch (error) {
          // User might not be logged in or have no subscriptions
          console.log('No user subscriptions found');
        }
      }
    } catch (error) {
      console.error('Fetch subscription plans error:', error);
      toast.error('Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  // Check if user already has this specific plan
  const isPlanLocked = (planId) => {
    return userSubscriptions.some(
      sub => sub.plan.id === planId && (sub.status === 'active' || sub.status === 'paused')
    );
  };

  // Get existing subscription for a plan
  const getExistingSubscription = (planId) => {
    return userSubscriptions.find(
      sub => sub.plan.id === planId && (sub.status === 'active' || sub.status === 'paused')
    );
  };

  const getFrequencyLabel = (frequency) => {
    const labels = {
      weekly: 'week',
      biweekly: '2 weeks',
      monthly: 'month',
      quarterly: 'quarter'
    };
    return labels[frequency] || frequency;
  };

  const getFrequencyDescription = (frequency) => {
    const descriptions = {
      weekly: 'Weekly',
      biweekly: 'Bi-weekly',
      monthly: 'Monthly',
      quarterly: 'Quarterly'
    };
    return descriptions[frequency] || frequency;
  };

  const handleSubscribe = (plan) => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      toast.error('Please login to subscribe');
      navigate('/login');
      return;
    }

    // Check if plan is locked
    if (isPlanLocked(plan.id)) {
      const existingSub = getExistingSubscription(plan.id);
      toast.error(
        `You already have a ${existingSub.status} subscription to this plan. Please manage it from My Subscriptions.`
      );
      return;
    }

    setSelectedPlan(plan);
    setShowModal(true);
  };

  const handleConfirmSubscription = async (pickupLocationId) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.post(
        backendUrl + '/api/subscription/subscribe',
        {
          planId: selectedPlan.id,
          pickupLocationId: pickupLocationId,
        },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success('Successfully subscribed!');
        setShowModal(false);
        navigate('/user-subscriptions');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Subscribe error:', error);
      toast.error(error.response?.data?.message || 'Failed to subscribe');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-16 px-4">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading subscription plans...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-16 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-medium text-gray-800 mb-4">
          Flower Subscription Plans
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Get fresh flowers delivered regularly. Choose from our flexible subscription plans.
        </p>
      </div>

      {/* Pricing Cards */}
      {plans.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">No subscription plans available at the moment.</p>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isLocked = isPlanLocked(plan.id);
            const existingSub = getExistingSubscription(plan.id);

            return (
              <div
                key={plan.id}
                className={`relative rounded-lg p-8 transition-all ${
                  isLocked
                    ? 'bg-gray-100 border border-gray-300 opacity-75'
                    : plan.isPopular
                    ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200'
                    : 'bg-gray-50 border border-gray-200'
                }`}
              >
                {/* Locked Badge */}
                {isLocked && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gray-600 text-white text-xs font-medium px-4 py-1 rounded-full flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      SUBSCRIBED
                    </span>
                  </div>
                )}

                {/* Popular Badge */}
                {!isLocked && plan.isPopular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-purple-600 text-white text-xs font-medium px-4 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                {/* Plan Name */}
                <h3 className="text-xl font-medium text-gray-800 mb-2">
                  {plan.name}
                </h3>

                {/* Subscription Status */}
                {isLocked && existingSub && (
                  <p className="text-sm text-gray-600 mb-3 font-medium">
                    Status: <span className="text-blue-600">{existingSub.status.charAt(0).toUpperCase() + existingSub.status.slice(1)}</span>
                  </p>
                )}

                {/* Description */}
                {plan.description && (
                  <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
                )}

                {/* Pricing */}
                <div className="mb-2">
                  {plan.discountPercentage > 0 && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl text-gray-400 line-through">
                        ${(plan.price / (1 - plan.discountPercentage / 100)).toFixed(2)}
                      </span>
                      <span className="bg-green-100 text-green-600 text-xs font-medium px-2 py-1 rounded">
                        {plan.discountPercentage}% OFF
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-4xl font-bold text-gray-900">
                      ${plan.price}
                    </span>
                    <span className="text-gray-600">
                      /{getFrequencyLabel(plan.frequency)}
                    </span>
                  </div>
                </div>

                {/* Frequency Info */}
                <p className="text-sm text-gray-500 mb-6">
                  {getFrequencyDescription(plan.frequency)} delivery
                </p>

                {/* Subscribe Button with Prohibited Icon on Hover */}
                <div className="relative group">
                  <button
                    onClick={() => handleSubscribe(plan)}
                    disabled={isLocked}
                    className={`w-full py-3 rounded-lg font-medium transition-all mb-6 ${
                      isLocked
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : plan.isPopular
                        ? 'bg-black text-white hover:bg-gray-800'
                        : 'bg-white text-gray-900 border border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {isLocked ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Already Subscribed
                      </span>
                    ) : (
                      'Subscribe'
                    )}
                  </button>

                  {/* Prohibited Icon on Hover */}
                  {isLocked && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none mb-6">
                      <div className="bg-red-600 rounded-full p-3 shadow-lg">
                        <svg
                          className="w-12 h-12 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>

                {/* Manage Subscription Link */}
                {isLocked && (
                  <a
                    href="/user-subscription"
                    className="block text-center text-sm text-blue-600 hover:text-blue-800 font-medium mb-6"
                  >
                    Manage Your Subscription →
                  </a>
                )}

                {/* Features */}
                <ul className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3 text-sm">
                      <span className="text-green-600 mt-0.5 flex-shrink-0">✓</span>
                      <span className={isLocked ? 'text-gray-600' : 'text-gray-700'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {/* Location Picker Modal */}
      {showModal && selectedPlan && (
        <LocationPickerModal
          plan={selectedPlan}
          onClose={() => setShowModal(false)}
          onConfirm={handleConfirmSubscription}
          backendUrl={backendUrl}
        />
      )}

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto mt-20">
        <h2 className="text-3xl font-medium text-gray-800 text-center mb-10">
          Frequently Asked Questions
        </h2>
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-2">
              Can I cancel my subscription anytime?
            </h3>
            <p className="text-gray-600 text-sm">
              Yes! You can cancel your subscription at any time. No questions asked.
              Your subscription will remain active until the end of your current billing period.
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-2">
              Can I have multiple subscriptions?
            </h3>
            <p className="text-gray-600 text-sm">
              You can have one active subscription per plan. To subscribe to a different plan,
              please cancel or pause your current subscription first.
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-2">
              Can I skip or pause deliveries?
            </h3>
            <p className="text-gray-600 text-sm">
              Absolutely! You can skip any delivery or pause your subscription through
              your account dashboard. Perfect for when you're on vacation or already have flowers.
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-2">
              How does pickup work?
            </h3>
            <p className="text-gray-600 text-sm">
              You'll select your preferred pickup location when subscribing. We'll notify
              you when your flowers are ready for pickup. Choose from multiple convenient locations.
            </p>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="max-w-6xl mx-auto mt-20 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 md:p-12">
        <h2 className="text-3xl font-medium text-gray-800 text-center mb-8">
          Why Subscribe?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="font-medium text-gray-900 mb-2">Save Money</h3>
            <p className="text-gray-600 text-sm">
              Get discounts on subscription plans plus additional savings on orders
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">🌸</div>
            <h3 className="font-medium text-gray-900 mb-2">Always Fresh</h3>
            <p className="text-gray-600 text-sm">
              Regular deliveries ensure you always have beautiful, fresh flowers at home
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="font-medium text-gray-900 mb-2">Flexible</h3>
            <p className="text-gray-600 text-sm">
              Skip, pause, or cancel anytime. Change your preferences as often as you like
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Location Picker Modal Component
const LocationPickerModal = ({ plan, onClose, onConfirm, backendUrl }) => {
  const [pickupLocations, setPickupLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPickupLocations();
  }, []);

  const fetchPickupLocations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(backendUrl + '/api/pickup-location/list-all');

      if (response.data.success) {
        // Filter locations that are available for this plan
        const availableLocations = response.data.locations.filter(
          (location) =>
            location.isActive &&
            plan.availablePickupLocations.includes(location.id)
        );
        setPickupLocations(availableLocations);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Fetch pickup locations error:', error);
      toast.error('Failed to load pickup locations');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (!selectedLocation) {
      toast.error('Please select a pickup location');
      return;
    }
    onConfirm(selectedLocation);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-medium text-gray-900">
              Select Pickup Location
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Choose where you'd like to pick up your {plan.name}
          </p>
        </div>

        {/* Content */}
        <div className="px-6 py-4 max-h-[50vh] overflow-y-auto">
          {loading ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading locations...</p>
            </div>
          ) : pickupLocations.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No pickup locations available for this plan
            </div>
          ) : (
            <div className="space-y-3">
              {pickupLocations.map((location) => (
                <div
                  key={location.id}
                  onClick={() => setSelectedLocation(location.id)}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedLocation === location.id
                      ? 'border-black bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedLocation === location.id}
                      onChange={() => {}}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{location.name}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {location.streetAddress}
                      </p>
                      <p className="text-sm text-gray-600">
                        {location.suburb}, {location.state} {location.postcode}
                      </p>
                      {location.contactPhone && (
                        <p className="text-sm text-gray-500 mt-1">
                          📞 {location.contactPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedLocation || loading}
            className="px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Confirm Subscription
          </button>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { toast } from 'react-toastify';
// import { useNavigate } from 'react-router-dom';

// const backendUrl = 'http://localhost:5000';

// const Subscriptions = () => {
//   const navigate = useNavigate();
//   const [plans, setPlans] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedPlan, setSelectedPlan] = useState(null);
//   const [showModal, setShowModal] = useState(false);

//   useEffect(() => {
//     fetchSubscriptionPlans()
//   }, [])

//   const fetchSubscriptionPlans = async () => {
//     try {
//       setLoading(true);
//       const response = await axios.get(backendUrl + '/api/subscription/plans');

//       if (response.data.success) {
//         setPlans(response.data.plans);
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.error('Fetch subscription plans error:', error);
//       toast.error('Failed to load subscription plans');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getFrequencyLabel = (frequency) => {
//     const labels = {
//       weekly: 'week',
//       biweekly: '2 weeks',
//       monthly: 'month',
//       quarterly: 'quarter'
//     };
//     return labels[frequency] || frequency;
//   };

//   const getFrequencyDescription = (frequency) => {
//     const descriptions = {
//       weekly: 'Weekly',
//       biweekly: 'Bi-weekly',
//       monthly: 'Monthly',
//       quarterly: 'Quarterly'
//     };
//     return descriptions[frequency] || frequency;
//   };

//   const handleSubscribe = (plan) => {
//     // Check if user is logged in (you need to implement this based on your auth system)
//     const token = localStorage.getItem('token'); // or however you store auth token
    
//     if (!token) {
//       toast.error('Please login to subscribe');
//       navigate('/login');
//       return;
//     }

//     setSelectedPlan(plan);
//     setShowModal(true);
//   };

//    const handleConfirmSubscription = async (pickupLocationId) => {
//     try {
//       const token = localStorage.getItem('token');
      
//       const response = await axios.post(
//         backendUrl + '/api/subscription/subscribe',
//         {
//           planId: selectedPlan.id,
//           pickupLocationId: pickupLocationId,
//           // stripeSubscriptionId will be added after payment integration
//         },
//         { headers: { token } }
//       );

//       if (response.data.success) {
//         toast.success('Successfully subscribed!');
//         setShowModal(false);
//         navigate('/user-subscription'); // Or wherever you want to redirect
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.error('Subscribe error:', error);
//       toast.error(error.response?.data?.message || 'Failed to subscribe');
//     }
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen py-16 px-4">
//         <div className="flex items-center justify-center py-20">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
//             <p className="text-gray-600">Loading subscription plans...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen py-16 px-4">
//       {/* Header */}
//       <div className="text-center mb-12">
//         <h1 className="text-4xl font-medium text-gray-800 mb-4">
//           Flower Subscription Plans
//         </h1>
//         <p className="text-gray-600 max-w-2xl mx-auto">
//           Get fresh flowers delivered regularly. Choose from our flexible subscription plans.
//         </p>
//       </div>

//       {/* Pricing Cards */}
//       {plans.length === 0 ? (
//         <div className="text-center py-20">
//           <p className="text-gray-500">No subscription plans available at the moment.</p>
//         </div>
//       ) : (
//         <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {plans.map((plan) => (
//             <div
//               key={plan.id}
//               className={`relative rounded-lg p-8 ${
//                 plan.isPopular
//                   ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200'
//                   : 'bg-gray-50 border border-gray-200'
//               }`}
//             >
//               {/* Popular Badge */}
//               {plan.isPopular && (
//                 <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
//                   <span className="bg-purple-600 text-white text-xs font-medium px-4 py-1 rounded-full">
//                     MOST POPULAR
//                   </span>
//                 </div>
//               )}

//               {/* Plan Name */}
//               <h3 className="text-xl font-medium text-gray-800 mb-2">
//                 {plan.name}
//               </h3>

//               {/* Description */}
//               {plan.description && (
//                 <p className="text-sm text-gray-600 mb-4">{plan.description}</p>
//               )}

//               {/* Pricing */}
//               <div className="mb-2">
//                 {plan.discountPercentage > 0 && (
//                   <div className="flex items-center gap-2 mb-1">
//                     <span className="text-2xl text-gray-400 line-through">
//                       ${(plan.price / (1 - plan.discountPercentage / 100)).toFixed(2)}
//                     </span>
//                     <span className="bg-green-100 text-green-600 text-xs font-medium px-2 py-1 rounded">
//                       {plan.discountPercentage}% OFF
//                     </span>
//                   </div>
//                 )}
//                 <div>
//                   <span className="text-4xl font-bold text-gray-900">
//                     ${plan.price}
//                   </span>
//                   <span className="text-gray-600">
//                     /{getFrequencyLabel(plan.frequency)}
//                   </span>
//                 </div>
//               </div>

//               {/* Frequency Info */}
//               <p className="text-sm text-gray-500 mb-6">
//                 {getFrequencyDescription(plan.frequency)} delivery
//               </p>

//               {/* Subscribe Button */}
//               <button
//                 onClick={() => handleSubscribe(plan)}
//                 className={`w-full py-3 rounded-lg font-medium transition-all mb-6 ${
//                   plan.isPopular
//                     ? 'bg-black text-white hover:bg-gray-800'
//                     : 'bg-white text-gray-900 border border-gray-300 hover:border-gray-400'
//                 }`}
//               >
//                 Subscribe Now
//               </button>

//               {/* Features */}
//               {plan.features && plan.features.length > 0 && (
//                 <ul className="space-y-3">
//                   {plan.features.map((feature, index) => (
//                     <li key={index} className="flex items-start gap-3 text-sm">
//                       <span className="text-green-600 mt-0.5 flex-shrink-0">✓</span>
//                       <span className="text-gray-700">{feature}</span>
//                     </li>
//                   ))}
//                 </ul>
//               )}

//               {/* Available Pickup Locations Count */}
//               {plan.pickupLocations && plan.pickupLocations.length > 0 && (
//                 <div className="mt-4 pt-4 border-t border-gray-200">
//                   <p className="text-xs text-gray-500">
//                     Available at {plan.pickupLocations.length} pickup location
//                     {plan.pickupLocations.length !== 1 ? 's' : ''}
//                   </p>
//                 </div>
//               )}
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Pickup Location Modal */}
//       {showModal && selectedPlan && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg max-w-md w-full p-6">
//             <h2 className="text-xl font-medium mb-4">Select Pickup Location</h2>
//             <p className="text-sm text-gray-600 mb-6">
//               Choose your preferred pickup location for {selectedPlan.name}
//             </p>

//             {selectedPlan.pickupLocations && selectedPlan.pickupLocations.length > 0 ? (
//               <div className="space-y-3 mb-6">
//                 {selectedPlan.pickupLocations.map((location) => (
//                   <button
//                     key={location.id}
//                     onClick={() => handleConfirmSubscription(location.id)}
//                     className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-gray-400 transition-all"
//                   >
//                     <p className="font-medium text-gray-900">{location.name}</p>
//                     <p className="text-sm text-gray-600 mt-1">
//                       {location.streetAddress}, {location.suburb}, {location.state} {location.postcode}
//                     </p>
//                   </button>
//                 ))}
//               </div>
//             ) : (
//               <p className="text-red-600 mb-6">
//                 No pickup locations available for this plan.
//               </p>
//             )}

//             <button
//               onClick={() => setShowModal(false)}
//               className="w-full py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
//             >
//               Cancel
//             </button>
//           </div>
//         </div>
//       )}

//       {/* FAQ Section */}
//       <div className="max-w-4xl mx-auto mt-20">
//         <h2 className="text-3xl font-medium text-gray-800 text-center mb-10">
//           Frequently Asked Questions
//         </h2>
//         <div className="space-y-6">
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               Can I cancel my subscription anytime?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               Yes! You can cancel your subscription at any time. No questions asked. 
//               Your subscription will remain active until the end of your current billing period.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               Can I skip or pause deliveries?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               Absolutely! You can skip any delivery or pause your subscription through 
//               your account dashboard. Perfect for when you're on vacation or already have flowers.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               How does pickup work?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               You'll select your preferred pickup location when subscribing. We'll notify 
//               you when your flowers are ready for pickup. Choose from multiple convenient locations.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               What if I'm not satisfied with my flowers?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               We guarantee the freshness and quality of every bouquet. If you're not 
//               completely satisfied, contact us within 24 hours and we'll make it right.
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Benefits Section */}
//       <div className="max-w-6xl mx-auto mt-20 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 md:p-12">
//         <h2 className="text-3xl font-medium text-gray-800 text-center mb-8">
//           Why Subscribe?
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//           <div className="text-center">
//             <div className="text-4xl mb-4">💰</div>
//             <h3 className="font-medium text-gray-900 mb-2">Save Money</h3>
//             <p className="text-gray-600 text-sm">
//               Get discounts on subscription plans plus additional benefits on purchases
//             </p>
//           </div>
//           <div className="text-center">
//             <div className="text-4xl mb-4">🌸</div>
//             <h3 className="font-medium text-gray-900 mb-2">Always Fresh</h3>
//             <p className="text-gray-600 text-sm">
//               Regular deliveries ensure you always have beautiful, fresh flowers at home
//             </p>
//           </div>
//           <div className="text-center">
//             <div className="text-4xl mb-4">⚡</div>
//             <h3 className="font-medium text-gray-900 mb-2">Flexible</h3>
//             <p className="text-gray-600 text-sm">
//               Skip, pause, or cancel anytime. Change your preferences as often as you like
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Subscriptions;
//   return (
//     <div className="min-h-screen py-16 px-4">
//       {/* Header */}
//       <div className="text-center mb-12">
//         <h1 className="text-4xl font-medium text-gray-800 mb-4">
//           Flower Subscription Plans
//         </h1>
//         <p className="text-gray-600 max-w-2xl mx-auto">
//           Get fresh flowers delivered regularly. Save more with quarterly and yearly subscriptions.
//         </p>
//       </div>

//       {/* Billing Cycle Toggle */}
//       <div className="flex justify-center mb-12">
//         <div className="inline-flex bg-gray-100 rounded-lg p-1">
//           <button
//             onClick={() => setBillingCycle('monthly')}
//             className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
//               billingCycle === 'monthly'
//                 ? 'bg-white text-gray-900 shadow-sm'
//                 : 'text-gray-600 hover:text-gray-900'
//             }`}
//           >
//             Monthly
//           </button>
//           <button
//             onClick={() => setBillingCycle('quarterly')}
//             className={`px-6 py-2 rounded-md text-sm font-medium transition-all relative ${
//               billingCycle === 'quarterly'
//                 ? 'bg-white text-gray-900 shadow-sm'
//                 : 'text-gray-600 hover:text-gray-900'
//             }`}
//           >
//             Quarterly
//             <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">
//               -15%
//             </span>
//           </button>
//           <button
//             onClick={() => setBillingCycle('yearly')}
//             className={`px-6 py-2 rounded-md text-sm font-medium transition-all relative ${
//               billingCycle === 'yearly'
//                 ? 'bg-white text-gray-900 shadow-sm'
//                 : 'text-gray-600 hover:text-gray-900'
//             }`}
//           >
//             Yearly
//             <span className="absolute -top-2 -right-2 bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full">
//               -25%
//             </span>
//           </button>
//         </div>
//       </div>

//       {/* Pricing Cards */}
//       <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {plans.map((plan, index) => {
//           const currentPrice = getPrice(plan);
//           const originalPrice = getOriginalPrice(plan);
//           const discount = getDiscount(plan);

//           return (
//             <div
//               key={index}
//               className={`relative rounded-lg p-8 ${
//                 plan.popular
//                   ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200'
//                   : 'bg-gray-50 border border-gray-200'
//               }`}
//             >
//               {/* Popular Badge */}
//               {plan.popular && (
//                 <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
//                   <span className="bg-purple-600 text-white text-xs font-medium px-4 py-1 rounded-full">
//                     MOST POPULAR
//                   </span>
//                 </div>
//               )}

//               {/* Plan Name */}
//               <h3 className="text-xl font-medium text-gray-800 mb-4">
//                 {plan.name}
//               </h3>

//               {/* Pricing */}
//               <div className="mb-2">
//                 {originalPrice && (
//                   <span className="text-2xl text-gray-400 line-through mr-2">
//                     ${originalPrice}
//                   </span>
//                 )}
//                 <span className="text-4xl font-bold text-gray-900">
//                   ${currentPrice}
//                 </span>
//                 <span className="text-gray-600">
//                   /{billingCycle === 'monthly' ? 'mo' : billingCycle === 'quarterly' ? 'qtr' : 'yr'}
//                 </span>
//               </div>

//               {/* Billing Info */}
//               <p className="text-sm text-gray-500 mb-6">{getTotalBilled(plan)}</p>

//               {/* Subscribe Button */}
//               <button
//                 className={`w-full py-3 rounded-lg font-medium transition-all mb-6 ${
//                   plan.popular
//                     ? 'bg-black text-white hover:bg-gray-800'
//                     : 'bg-white text-gray-900 border border-gray-300 hover:border-gray-400'
//                 }`}
//               >
//                 Subscribe
//               </button>

//               {/* Features */}
//               <ul className="space-y-3">
//                 {plan.features.map((feature, featureIndex) => (
//                   <li key={featureIndex} className="flex items-start gap-3 text-sm">
//                     <span className="text-green-600 mt-0.5 flex-shrink-0">✓</span>
//                     <span className="text-gray-700">{feature}</span>
//                   </li>
//                 ))}
//               </ul>
//             </div>
//           );
//         })}
//       </div>

//       {/* FAQ Section */}
//       <div className="max-w-4xl mx-auto mt-20">
//         <h2 className="text-3xl font-medium text-gray-800 text-center mb-10">
//           Frequently Asked Questions
//         </h2>
//         <div className="space-y-6">
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               Can I cancel my subscription anytime?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               Yes! You can cancel your subscription at any time. No questions asked. 
//               Your subscription will remain active until the end of your current billing period.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               Can I skip or pause deliveries?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               Absolutely! You can skip any delivery or pause your subscription through 
//               your account dashboard. Perfect for when you're on vacation or already have flowers.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               How does pickup work?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               You'll select your preferred pickup location when subscribing. We'll notify 
//               you when your flowers are ready for pickup. Choose from multiple convenient locations.
//             </p>
//           </div>
//           <div className="bg-gray-50 rounded-lg p-6">
//             <h3 className="font-medium text-gray-900 mb-2">
//               What if I'm not satisfied with my flowers?
//             </h3>
//             <p className="text-gray-600 text-sm">
//               We guarantee the freshness and quality of every bouquet. If you're not 
//               completely satisfied, contact us within 24 hours and we'll make it right.
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Benefits Section */}
//       <div className="max-w-6xl mx-auto mt-20 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8 md:p-12">
//         <h2 className="text-3xl font-medium text-gray-800 text-center mb-8">
//           Why Subscribe?
//         </h2>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//           <div className="text-center">
//             <div className="text-4xl mb-4">💰</div>
//             <h3 className="font-medium text-gray-900 mb-2">Save Money</h3>
//             <p className="text-gray-600 text-sm">
//               Get up to 25% off with yearly subscriptions plus additional discounts on purchases
//             </p>
//           </div>
//           <div className="text-center">
//             <div className="text-4xl mb-4">🌸</div>
//             <h3 className="font-medium text-gray-900 mb-2">Always Fresh</h3>
//             <p className="text-gray-600 text-sm">
//               Regular deliveries ensure you always have beautiful, fresh flowers at home
//             </p>
//           </div>
//           <div className="text-center">
//             <div className="text-4xl mb-4">⚡</div>
//             <h3 className="font-medium text-gray-900 mb-2">Flexible</h3>
//             <p className="text-gray-600 text-sm">
//               Skip, pause, or cancel anytime. Change your preferences as often as you like
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Subscriptions;