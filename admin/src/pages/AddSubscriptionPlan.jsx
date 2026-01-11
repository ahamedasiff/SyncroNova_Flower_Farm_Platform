import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import { backendUrl } from '../App';
import { toast } from 'react-toastify';

const AddSubscriptionPlan = ({ token }) => {
  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('monthly');
  const [price, setPrice] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [isPopular, setIsPopular] = useState(false);

  // Features management
  const [features, setFeatures] = useState(['']);
  const [featureInput, setFeatureInput] = useState('');

  // Pickup locations
  const [allLocations, setAllLocations] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);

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
      toast.error('Failed to load pickup locations');
    }
  };

  // Toggle location selection
  const toggleLocationSelection = (locationId) => {
    setSelectedLocations((prev) => {
      if (prev.includes(locationId)) {
        return prev.filter((id) => id !== locationId);
      } else {
        return [...prev, locationId];
      }
    });
  };

  // Add feature
  const addFeature = () => {
    if (featureInput.trim()) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  // Remove feature
  const removeFeature = (index) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  // Update feature
  const updateFeature = (index, value) => {
    const updated = [...features];
    updated[index] = value;
    setFeatures(updated);
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Filter out empty features
    const validFeatures = features.filter((f) => f.trim());

    if (validFeatures.length === 0) {
      toast.error('Please add at least one feature');
      return;
    }

    try {
      const planData = {
        name,
        description,
        frequency,
        price: parseFloat(price),
        discountPercentage: parseFloat(discountPercentage),
        availablePickupLocations: JSON.stringify(selectedLocations),
        features: JSON.stringify(validFeatures),
        isPopular,
      };

      const response = await axios.post(
        'http://localhost:5000/api/subscription/plan/add',
        planData,
        // { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        // Reset form
        setName('');
        setDescription('');
        setFrequency('monthly');
        setPrice('');
        setDiscountPercentage('0');
        setIsActive(true);
        setIsPopular(false);
        setSelectedLocations([]);
        setFeatures(['']);
        setFeatureInput('');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    fetchPickupLocations();
  }, []);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col w-full items-start gap-4">
      <div className="mb-2">
        <h2 className="text-2xl font-medium">Add Subscription Plan</h2>
        <p className="text-sm text-gray-600 mt-1">
          Create a new subscription plan for customers
        </p>
      </div>

      {/* Plan Name */}
      <div className="w-full">
        <p className="mb-2">
          Plan Name <span className="text-red-500">*</span>
        </p>
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          className="w-full max-w-[500px] px-3 py-2 border border-gray-300 rounded"
          type="text"
          placeholder="e.g., Premium Monthly Bouquet"
          required
        />
      </div>

      {/* Description */}
      <div className="w-full">
        <p className="mb-2">Description</p>
        <textarea
          onChange={(e) => setDescription(e.target.value)}
          value={description}
          className="w-full max-w-[500px] px-3 py-2 border border-gray-300 rounded"
          placeholder="Describe what's included in this plan..."
          rows="4"
        />
      </div>

      {/* Frequency and Price */}
      <div className="flex flex-col sm:flex-row gap-4 w-full">
        {/* Frequency */}
        <div className="flex-1">
          <p className="mb-2">
            Delivery Frequency <span className="text-red-500">*</span>
          </p>
          <select
            onChange={(e) => setFrequency(e.target.value)}
            value={frequency}
            className="w-full px-3 py-2 border border-gray-300 rounded"
            required
          >
            <option value="weekly">Weekly</option>
            <option value="biweekly">Bi-weekly (Every 2 weeks)</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly (Every 3 months)</option>
          </select>
        </div>

        {/* Price */}
        <div className="flex-1">
          <p className="mb-2">
            Price ($) <span className="text-red-500">*</span>
          </p>
          <input
            onChange={(e) => setPrice(e.target.value)}
            value={price}
            className="w-full px-3 py-2 border border-gray-300 rounded"
            type="number"
            step="0.01"
            placeholder="0.00"
            required
          />
        </div>

        {/* Discount Percentage */}
        <div className="flex-1">
          <p className="mb-2">Discount on Orders (%)</p>
          <input
            onChange={(e) => setDiscountPercentage(e.target.value)}
            value={discountPercentage}
            className="w-full px-3 py-2 border border-gray-300 rounded"
            type="number"
            step="0.01"
            min="0"
            max="100"
            placeholder="0"
          />
          <p className="text-xs text-gray-500 mt-1">
            Subscribers get this discount on all orders
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div className="w-full border border-gray-300 p-4 rounded">
        <p className="mb-3 font-medium">
          Plan Features <span className="text-red-500">*</span>
        </p>
        <p className="text-xs text-gray-600 mb-3">
          Add features that will be displayed on the subscription page
        </p>

        {/* Feature Input */}
        <div className="flex gap-2 mb-4">
          <input
            value={featureInput}
            onChange={(e) => setFeatureInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addFeature();
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-300 rounded"
            type="text"
            placeholder="e.g., Weekly flower delivery"
          />
          <button
            type="button"
            onClick={addFeature}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Add
          </button>
        </div>

        {/* Features List */}
        <div className="space-y-2">
          {features.map((feature, index) => (
            <div key={index} className="flex gap-2 items-center">
              <span className="text-green-600">✓</span>
              <input
                value={feature}
                onChange={(e) => updateFeature(index, e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                type="text"
                placeholder="Feature description"
              />
              <button
                type="button"
                onClick={() => removeFeature(index)}
                className="px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {features.filter((f) => f.trim()).length > 0 && (
          <p className="text-sm text-green-600 mt-3">
            {features.filter((f) => f.trim()).length} feature
            {features.filter((f) => f.trim()).length !== 1 ? 's' : ''} added
          </p>
        )}
      </div>

      {/* Available Pickup Locations */}
      <div className="w-full border border-gray-300 p-4 rounded">
        <p className="mb-3 font-medium">
          Available Pickup Locations <span className="text-red-500">*</span>
        </p>
        <p className="text-xs text-gray-600 mb-3">
          Select pickup locations where subscribers can collect their orders
        </p>

        {allLocations.length === 0 ? (
          <p className="text-sm text-gray-500">No pickup locations available</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
            {allLocations
              .filter((location) => location.isActive)
              .map((location) => (
                <div
                  key={location.id}
                  onClick={() => toggleLocationSelection(location.id)}
                  className={`p-3 border-2 rounded cursor-pointer transition-all ${
                    selectedLocations.includes(location.id)
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={selectedLocations.includes(location.id)}
                      onChange={() => {}}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium text-sm">{location.name}</p>
                      <p className="text-xs text-gray-600">
                        {location.streetAddress}, {location.suburb}
                      </p>
                      <p className="text-xs text-gray-500">
                        {location.state} {location.postcode}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}

        {selectedLocations.length > 0 && (
          <p className="text-sm text-green-600 mt-3">
            {selectedLocations.length} location{selectedLocations.length !== 1 ? 's' : ''}{' '}
            selected
          </p>
        )}
      </div>

      {/* Is Popular */}
      <div className="flex gap-2 mt-2">
        <input
          onChange={() => setIsPopular((prev) => !prev)}
          checked={isPopular}
          type="checkbox"
          id="isPopular"
        />
        <label className="cursor-pointer text-sm" htmlFor="isPopular">
          Mark as "Most Popular" plan (will be highlighted on subscription page)
        </label>
      </div>

      {/* Is Active */}
      <div className="flex gap-2">
        <input
          onChange={() => setIsActive((prev) => !prev)}
          checked={isActive}
          type="checkbox"
          id="isActive"
        />
        <label className="cursor-pointer text-sm" htmlFor="isActive">
          Plan is active (visible to customers)
        </label>
      </div>

      {/* Submit Button */}
      <button
        className="w-48 py-3 mt-4 bg-black text-white hover:bg-gray-800 rounded"
        type="submit"
      >
        ADD PLAN
      </button>
    </form>
  );
};

export default AddSubscriptionPlan;