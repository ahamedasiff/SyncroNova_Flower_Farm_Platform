import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { toast } from 'react-toastify';

const ListSubscriptionPlans = ({ token }) => {
  const [plans, setPlans] = useState([]);
  const [allLocations, setAllLocations] = useState([]);
  const [editingPlan, setEditingPlan] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Edit form states
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    frequency: 'monthly',
    price: '',
    discountPercentage: '0',
    isActive: true,
    isPopular: false,
    availablePickupLocations: [],
    features: [],
  });

const [featureInput, setFeatureInput] = useState('');


  // Fetch all subscription plans
  const fetchPlans = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/subscription/plan/list-all', 
    //     {
    //     // headers: { token },
    //   }
    );

      if (response.data.success) {
        setPlans(response.data.plans);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Fetch all pickup locations
  const fetchPickupLocations = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/pickup-location/list-all',
    //     {
    //     headers: { token },
    //   }
    );

      if (response.data.success) {
        setAllLocations(response.data.locations);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Delete plan
  const deletePlan = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subscription plan?')) {
      return;
    }

    try {
      const response = await axios.delete(
        `http://localhost:5000/api/subscription/plan/delete/${id}`
        // { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchPlans();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Open edit modal
  const openEditModal = (plan) => {
    setEditingPlan(plan);

    // Parse features if it's a string
    let parsedFeatures = [];
    if (plan.features) {
      if (typeof plan.features === 'string') {
        try {
          parsedFeatures = JSON.parse(plan.features);
        } catch (e) {
          console.error('Failed to parse features:', e);
          parsedFeatures = [];
        }
      } else if (Array.isArray(plan.features)) {
        parsedFeatures = plan.features;
      }
    }

    // Parse locations if it's a string
    let parsedLocations = [];
    if (plan.availablePickupLocations) {
      if (typeof plan.availablePickupLocations === 'string') {
        try {
          parsedLocations = JSON.parse(plan.availablePickupLocations);
        } catch (e) {
          console.error('Failed to parse locations:', e);
          parsedLocations = [];
        }
      } else if (Array.isArray(plan.availablePickupLocations)) {
        parsedLocations = plan.availablePickupLocations;
      }
    }

    setEditForm({
      name: plan.name,
      description: plan.description || '',
      frequency: plan.frequency,
      price: plan.price.toString(),
      discountPercentage: plan.discountPercentage.toString(),
      isActive: plan.isActive,
      isPopular: plan.isPopular || false,
      availablePickupLocations: parsedLocations,
      features: parsedFeatures,
    });
    setShowEditModal(true);
  };

  // Close edit modal
  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingPlan(null);
  };

  // Handle edit form change
  const handleEditFormChange = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Toggle location in edit form
  const toggleEditLocation = (locationId) => {
    setEditForm((prev) => ({
      ...prev,
      availablePickupLocations: prev.availablePickupLocations.includes(locationId)
        ? prev.availablePickupLocations.filter((id) => id !== locationId)
        : [...prev.availablePickupLocations, locationId],
    }));
  };

  //Add feature to edit form
  const addEditFeature = () => {
    if (featureInput.trim()) {
      setEditForm((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput('');
    }
  };

  // Remove feature from edit form
  const removeEditFeature = (index) => {
    setEditForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  // Update feature in edit form
  const updateEditFeature = (index, value) => {
    setEditForm((prev) => {
      const updated = [...prev.features];
      updated[index] = value;
      return { ...prev, features: updated };
    });
  };

  // Update plan
  const updatePlan = async (e) => {
    e.preventDefault();

    // Filter out empty features
    const validFeatures = editForm.features.filter((f) => f.trim());

    if (validFeatures.length === 0) {
      toast.error('Please add at least one feature');
      return;
    }

    try {
      const updateData = {
        id: editingPlan.id,
        name: editForm.name,
        description: editForm.description,
        frequency: editForm.frequency,
        price: parseFloat(editForm.price),
        discountPercentage: parseFloat(editForm.discountPercentage),
        isActive: editForm.isActive,
        isPopular: editForm.isPopular,
        availablePickupLocations: JSON.stringify(editForm.availablePickupLocations),
        features: JSON.stringify(validFeatures),
      };

      const response = await axios.put(
        'http://localhost:5000/api/subscription/plan/update',
        updateData,
        // { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        closeEditModal();
        await fetchPlans();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Toggle active status
  const toggleActiveStatus = async (id, currentStatus) => {
    try {
      const response = await axios.put(
        backendUrl + '/api/subscription/update-plan',
        { id, isActive: !currentStatus },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(`Plan ${!currentStatus ? 'activated' : 'deactivated'}`);
        await fetchPlans();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  // Get location names
  const getLocationNames = (locationIds) => {
    if (!locationIds || locationIds.length === 0) return 'No locations';
    const names = locationIds
      .map((id) => {
        const location = allLocations.find((loc) => loc.id === id);
        return location ? location.name : null;
      })
      .filter(Boolean);
    return names.length > 0 ? names.join(', ') : 'No locations';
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

  useEffect(() => {
    fetchPlans();
    fetchPickupLocations();
  }, []);

  return (
    <>
      <div className="mb-4">
        <p className="text-lg font-medium">Subscription Plans</p>
        <p className="text-sm text-gray-600 mt-1">
          Total: {plans.length} plan{plans.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {/* List Table Title */}
        <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_1fr_2fr] items-center py-1 px-2 border bg-gray-100 text-sm">
          <b>Plan Name</b>
          <b>Frequency</b>
          <b>Price</b>
          <b>Discount</b>
          <b>Status</b>
          <b className="text-center">Actions</b>
        </div>

        {/* Plans List */}
        {plans.length === 0 ? (
          <div className="text-center py-10 text-gray-500">No subscription plans found</div>
        ) : (
          plans.map((plan, index) => (
            <div
              className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_2fr] items-center gap-2 py-3 px-2 border text-sm"
              key={index}
            >
              {/* Plan Name & Description */}
              <div>
                <p className="font-medium">{plan.name}</p>
                {plan.description && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {plan.description}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  {plan.availablePickupLocations
                    ? plan.availablePickupLocations.length
                    : 0}{' '}
                  location(s)
                </p>
                <p className="text-xs text-blue-600">
                    {plan.features ? plan.features.length : 0} feature(s)
                  </p>
              </div>

              {/* Frequency */}
              <p className="capitalize">{formatFrequency(plan.frequency)}</p>

              {/* Price */}
              <p className="font-medium">
                {currency}
                {parseFloat(plan.price).toFixed(2)}
              </p>

              {/* Discount */}
              <p className="text-green-600 font-medium">
                {parseFloat(plan.discountPercentage).toFixed(0)}%
              </p>

              {/* Status */}
              <div>
                <button
                  onClick={() => toggleActiveStatus(plan.id, plan.isActive)}
                  className={`px-2 py-1 rounded text-xs ${
                    plan.isActive
                      ? 'bg-green-100 text-green-600'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {plan.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => openEditModal(plan)}
                  className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => deletePlan(plan.id)}
                  className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-medium">Edit Subscription Plan</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={updatePlan} className="space-y-4">
              {/* Plan Name */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Plan Name <span className="text-red-500">*</span>
                </label>
                <input
                  onChange={(e) => handleEditFormChange('name', e.target.value)}
                  value={editForm.name}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="text"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  onChange={(e) => handleEditFormChange('description', e.target.value)}
                  value={editForm.description}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  rows="3"
                />
              </div>

              {/* Frequency, Price, Discount */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Frequency <span className="text-red-500">*</span>
                  </label>
                  <select
                    onChange={(e) => handleEditFormChange('frequency', e.target.value)}
                    value={editForm.frequency}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    required
                  >
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Price ($) <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={(e) => handleEditFormChange('price', e.target.value)}
                    value={editForm.price}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    type="number"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Discount (%)</label>
                  <input
                    onChange={(e) =>
                      handleEditFormChange('discountPercentage', e.target.value)
                    }
                    value={editForm.discountPercentage}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              {/* Pickup Locations */}
              <div className="border border-gray-300 p-3 rounded">
                <p className="font-medium mb-2 text-sm">Available Pickup Locations</p>
                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                  {allLocations
                    .filter((location) => location.isActive)
                    .map((location) => (
                      <div
                        key={location.id}
                        onClick={() => toggleEditLocation(location.id)}
                        className={`p-2 border rounded cursor-pointer text-xs ${
                          editForm.availablePickupLocations.includes(location.id)
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={editForm.availablePickupLocations.includes(
                              location.id
                            )}
                            onChange={() => {}}
                          />
                          <div>
                            <p className="font-medium">{location.name}</p>
                            <p className="text-gray-500">
                              {location.suburb}, {location.state}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Features Section */}
              <div className="border border-gray-300 p-3 rounded">
                <p className="font-medium mb-2 text-sm">
                  Plan Features <span className="text-red-500">*</span>
                </p>
                
                {/* Feature Input */}
                <div className="flex gap-2 mb-3">
                  <input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addEditFeature();
                      }
                    }}
                    className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                    type="text"
                    placeholder="Add a feature..."
                  />
                  <button
                    type="button"
                    onClick={addEditFeature}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                  >
                    Add
                  </button>
                </div>

                {/* Features List */}
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {editForm.features.map((feature, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <span className="text-green-600 text-xs">✓</span>
                      <input
                        value={feature}
                        onChange={(e) => updateEditFeature(index, e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
                        type="text"
                      />
                      <button
                        type="button"
                        onClick={() => removeEditFeature(index)}
                        className="px-2 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                {editForm.features.filter((f) => f.trim()).length > 0 && (
                  <p className="text-xs text-green-600 mt-2">
                    {editForm.features.filter((f) => f.trim()).length} feature(s)
                  </p>
                )}
              </div>

              {/* Is Popular */}
              <div className="flex gap-2">
                <input
                  onChange={(e) => handleEditFormChange('isPopular', e.target.checked)}
                  checked={editForm.isPopular}
                  type="checkbox"
                  id="editIsPopular"
                />
                <label className="cursor-pointer text-sm" htmlFor="editIsPopular">
                  Mark as "Most Popular" plan
                </label>
              </div>


              {/* Is Active */}
              <div className="flex gap-2">
                <input
                  onChange={(e) => handleEditFormChange('isActive', e.target.checked)}
                  checked={editForm.isActive}
                  type="checkbox"
                  id="editIsActive"
                />
                <label className="cursor-pointer text-sm" htmlFor="editIsActive">
                  Plan is active (visible to customers)
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-black text-white rounded hover:bg-gray-800"
                >
                  Update Plan
                </button>
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ListSubscriptionPlans;