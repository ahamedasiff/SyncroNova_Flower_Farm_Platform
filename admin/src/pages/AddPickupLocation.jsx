import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const backendUrl = 'http://localhost:5000'; // Defined locally

const AddPickupLocation = ({ token }) => {
  const [formData, setFormData] = useState({
    name: '',
    streetAddress: '',
    suburb: '',
    state: 'NSW',
    postcode: '',
    country: 'Australia',
    description: '',
    contactPhone: '',
    operatingHours: {
      monday: '09:00-17:00',
      tuesday: '09:00-17:00',
      wednesday: '09:00-17:00',
      thursday: '09:00-17:00',
      friday: '09:00-17:00',
      saturday: '09:00-13:00',
      sunday: 'Closed',
    },
  });

  const australianStates = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  // Handle form field change
  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle operating hours change
  const handleOperatingHoursChange = (day, value) => {
    setFormData((prev) => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [day]: value,
      },
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const submitData = {
        ...formData,
        operatingHours: JSON.stringify(formData.operatingHours),
      };

      const response = await axios.post(
        backendUrl + '/api/pickup-location/add',
        submitData
        // { headers: { token } }
      );

      if (response.status === 201) {
        toast.success(response.data.message);
        // Reset form
        setFormData({
          name: '',
          streetAddress: '',
          suburb: '',
          state: 'NSW',
          postcode: '',
          country: 'Australia',
          description: '',
          contactPhone: '',
          operatingHours: {
            monday: '09:00-17:00',
            tuesday: '09:00-17:00',
            wednesday: '09:00-17:00',
            thursday: '09:00-17:00',
            friday: '09:00-17:00',
            saturday: '09:00-13:00',
            sunday: 'Closed',
          },
        });
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col w-full items-start gap-4 px-4 sm:px-6 md:px-8"
    >
      <div className="w-full">
        <h2 className="text-xl font-medium mb-2">Add Pickup Location</h2>
        <p className="text-sm text-gray-600 mb-6">
          Create a new pickup location for customers to select during checkout
        </p>
      </div>

      {/* Location Name */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-1">
          Location Name <span className="text-red-500">*</span>
        </label>
        <input
          onChange={(e) => handleChange('name', e.target.value)}
          value={formData.name}
          className="w-full max-w-[600px] px-3 py-2 border border-gray-300 rounded"
          type="text"
          placeholder="e.g., Sydney CBD Pickup Point"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          A descriptive name for the pickup location
        </p>
      </div>

      {/* Street Address */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-1">
          Street Address <span className="text-red-500">*</span>
        </label>
        <input
          onChange={(e) => handleChange('streetAddress', e.target.value)}
          value={formData.streetAddress}
          className="w-full max-w-[600px] px-3 py-2 border border-gray-300 rounded"
          type="text"
          placeholder="e.g., 123 George Street"
          required
        />
      </div>

      {/* Suburb, State, Postcode */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-2">Location Details</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-[600px]">
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Suburb <span className="text-red-500">*</span>
            </label>
            <input
              onChange={(e) => handleChange('suburb', e.target.value)}
              value={formData.suburb}
              className="w-full px-3 py-2 border border-gray-300 rounded"
              type="text"
              placeholder="Sydney"
              required
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              State <span className="text-red-500">*</span>
            </label>
            <select
              onChange={(e) => handleChange('state', e.target.value)}
              value={formData.state}
              className="w-full px-3 py-2 border border-gray-300 rounded"
              required
            >
              {australianStates.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">
              Postcode <span className="text-red-500">*</span>
            </label>
            <input
              onChange={(e) => handleChange('postcode', e.target.value)}
              value={formData.postcode}
              className="w-full px-3 py-2 border border-gray-300 rounded"
              type="text"
              pattern="[0-9]{4}"
              placeholder="2000"
              title="Please enter a 4-digit postcode"
              required
            />
          </div>
        </div>
      </div>

      {/* Contact Phone */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-1">Contact Phone</label>
        <input
          onChange={(e) => handleChange('contactPhone', e.target.value)}
          value={formData.contactPhone}
          className="w-full max-w-[600px] px-3 py-2 border border-gray-300 rounded"
          type="tel"
          placeholder="+61 400 000 000"
        />
        <p className="text-xs text-gray-500 mt-1">Optional contact number for this location</p>
      </div>

      {/* Description */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea
          onChange={(e) => handleChange('description', e.target.value)}
          value={formData.description}
          className="w-full max-w-[600px] px-3 py-2 border border-gray-300 rounded"
          rows="4"
          placeholder="Additional details about the pickup location (e.g., parking info, landmark, special instructions)..."
        />
        <p className="text-xs text-gray-500 mt-1">
          Optional additional information to help customers find the location
        </p>
      </div>

      {/* Operating Hours */}
      <div className="w-full">
        <label className="block text-sm font-medium mb-2">Operating Hours</label>
        <div className="border border-gray-300 p-4 rounded max-w-[600px]">
          <p className="text-xs text-gray-500 mb-3">
            Specify when this location is available for pickup. Use format: 09:00-17:00 or type
            "Closed" for closed days
          </p>
          <div className="space-y-2">
            {daysOfWeek.map((day) => (
              <div key={day} className="flex items-center gap-3">
                <label className="capitalize w-24 text-sm font-medium text-gray-700">
                  {day}:
                </label>
                <input
                  onChange={(e) => handleOperatingHoursChange(day, e.target.value)}
                  value={formData.operatingHours[day]}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded"
                  type="text"
                  placeholder="09:00-17:00 or Closed"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="w-full max-w-[600px]">
        <button
          type="submit"
          className="w-full py-3 mt-4 bg-black text-white rounded hover:bg-gray-800 transition font-medium"
        >
          Add Pickup Location
        </button>
      </div>
    </form>
  );
};

export default AddPickupLocation;
// import React, { useState } from 'react';
// import axios from 'axios';
// import { backendUrl } from '../App';
// import { toast } from 'react-toastify';

// const AddPickupLocation = ({ token }) => {
//   // Form states
//   const [name, setName] = useState('');
//   const [streetAddress, setStreetAddress] = useState('');
//   const [suburb, setSuburb] = useState('');
//   const [state, setState] = useState('NSW');
//   const [postcode, setPostcode] = useState('');
//   const [country, setCountry] = useState('Australia');
//   const [description, setDescription] = useState('');
//   const [contactPhone, setContactPhone] = useState('');
//   const [isActive, setIsActive] = useState(true);

//   // Operating hours for each day
//   const [operatingHours, setOperatingHours] = useState({
//     monday: '09:00-17:00',
//     tuesday: '09:00-17:00',
//     wednesday: '09:00-17:00',
//     thursday: '09:00-17:00',
//     friday: '09:00-17:00',
//     saturday: '09:00-13:00',
//     sunday: 'Closed',
//   });

//   // Australian states
//   const australianStates = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];

//   // Days of week
//   const daysOfWeek = [
//     'monday',
//     'tuesday',
//     'wednesday',
//     'thursday',
//     'friday',
//     'saturday',
//     'sunday',
//   ];

//   // Handle operating hours change
//   const handleOperatingHoursChange = (day, value) => {
//     setOperatingHours((prev) => ({
//       ...prev,
//       [day]: value,
//     }));
//   };

//   // Handle form submit
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const locationData = {
//         name,
//         streetAddress,
//         suburb,
//         state,
//         postcode,
//         country,
//         description,
//         operatingHours: JSON.stringify(operatingHours),
//         contactPhone,
//       };

//       const response = await axios.post(
//         backendUrl + '/api/pickup-location/add',
//         locationData,
//         { headers: { token } }
//       );

//       if (response.data.success) {
//         toast.success(response.data.message);
//         // Reset form
//         setName('');
//         setStreetAddress('');
//         setSuburb('');
//         setState('NSW');
//         setPostcode('');
//         setCountry('Australia');
//         setDescription('');
//         setContactPhone('');
//         setIsActive(true);
//         setOperatingHours({
//           monday: '09:00-17:00',
//           tuesday: '09:00-17:00',
//           wednesday: '09:00-17:00',
//           thursday: '09:00-17:00',
//           friday: '09:00-17:00',
//           saturday: '09:00-13:00',
//           sunday: 'Closed',
//         });
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} className="flex flex-col w-full items-start gap-4">
//       <div className="mb-2">
//         <h2 className="text-2xl font-medium">Add Pickup Location</h2>
//         <p className="text-sm text-gray-600 mt-1">
//           Create a new pickup location for customers to collect their orders
//         </p>
//       </div>

//       {/* Location Name */}
//       <div className="w-full">
//         <p className="mb-2">
//           Location Name <span className="text-red-500">*</span>
//         </p>
//         <input
//           onChange={(e) => setName(e.target.value)}
//           value={name}
//           className="w-full max-w-[500px] px-3 py-2 border border-gray-300"
//           type="text"
//           placeholder="e.g., Sydney CBD Pickup Point"
//           required
//         />
//       </div>

//       {/* Street Address */}
//       <div className="w-full">
//         <p className="mb-2">
//           Street Address <span className="text-red-500">*</span>
//         </p>
//         <input
//           onChange={(e) => setStreetAddress(e.target.value)}
//           value={streetAddress}
//           className="w-full max-w-[500px] px-3 py-2 border border-gray-300"
//           type="text"
//           placeholder="e.g., 123 George Street"
//           required
//         />
//       </div>

//       {/* Suburb, State, Postcode */}
//       <div className="flex flex-col sm:flex-row gap-4 w-full">
//         {/* Suburb */}
//         <div className="flex-1">
//           <p className="mb-2">
//             Suburb <span className="text-red-500">*</span>
//           </p>
//           <input
//             onChange={(e) => setSuburb(e.target.value)}
//             value={suburb}
//             className="w-full px-3 py-2 border border-gray-300"
//             type="text"
//             placeholder="e.g., Sydney"
//             required
//           />
//         </div>

//         {/* State */}
//         <div className="flex-1">
//           <p className="mb-2">
//             State <span className="text-red-500">*</span>
//           </p>
//           <select
//             onChange={(e) => setState(e.target.value)}
//             value={state}
//             className="w-full px-3 py-2 border border-gray-300"
//             required
//           >
//             {australianStates.map((s) => (
//               <option key={s} value={s}>
//                 {s}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Postcode */}
//         <div className="flex-1">
//           <p className="mb-2">
//             Postcode <span className="text-red-500">*</span>
//           </p>
//           <input
//             onChange={(e) => setPostcode(e.target.value)}
//             value={postcode}
//             className="w-full px-3 py-2 border border-gray-300"
//             type="text"
//             placeholder="2000"
//             pattern="[0-9]{4}"
//             title="Please enter a valid 4-digit postcode"
//             required
//           />
//         </div>
//       </div>

//       {/* Country */}
//       <div className="w-full">
//         <p className="mb-2">Country</p>
//         <input
//           onChange={(e) => setCountry(e.target.value)}
//           value={country}
//           className="w-full max-w-[500px] px-3 py-2 border border-gray-300 bg-gray-50"
//           type="text"
//           readOnly
//         />
//       </div>

//       {/* Contact Phone */}
//       <div className="w-full">
//         <p className="mb-2">Contact Phone</p>
//         <input
//           onChange={(e) => setContactPhone(e.target.value)}
//           value={contactPhone}
//           className="w-full max-w-[500px] px-3 py-2 border border-gray-300"
//           type="tel"
//           placeholder="e.g., (02) 1234 5678"
//         />
//       </div>

//       {/* Description */}
//       <div className="w-full">
//         <p className="mb-2">Description</p>
//         <textarea
//           onChange={(e) => setDescription(e.target.value)}
//           value={description}
//           className="w-full max-w-[500px] px-3 py-2 border border-gray-300"
//           placeholder="Additional details about the pickup location..."
//           rows="3"
//         />
//       </div>

//       {/* Operating Hours */}
//       <div className="w-full border border-gray-300 p-4 rounded max-w-[600px]">
//         <p className="mb-3 font-medium">Operating Hours</p>
//         <p className="text-xs text-gray-600 mb-3">
//           Set opening hours for each day of the week
//         </p>
//         <div className="space-y-3">
//           {daysOfWeek.map((day) => (
//             <div key={day} className="flex flex-col sm:flex-row sm:items-center gap-2">
//               <label className="capitalize w-24 text-sm font-medium">{day}:</label>
//               <input
//                 onChange={(e) => handleOperatingHoursChange(day, e.target.value)}
//                 value={operatingHours[day]}
//                 className="flex-1 px-3 py-2 border border-gray-300 text-sm"
//                 type="text"
//                 placeholder="e.g., 09:00-17:00 or Closed"
//               />
//             </div>
//           ))}
//         </div>
//         <p className="text-xs text-gray-500 mt-3">
//           Format: HH:MM-HH:MM (e.g., 09:00-17:00) or "Closed"
//         </p>
//       </div>

//       {/* Is Active */}
//       <div className="flex gap-2 mt-2">
//         <input
//           onChange={() => setIsActive((prev) => !prev)}
//           checked={isActive}
//           type="checkbox"
//           id="isActive"
//         />
//         <label className="cursor-pointer text-sm" htmlFor="isActive">
//           Location is active (visible to customers)
//         </label>
//       </div>

//       {/* Submit Button */}
//       <button
//         className="w-48 py-3 mt-4 bg-black text-white hover:bg-gray-800"
//         type="submit"
//       >
//         ADD LOCATION
//       </button>
//     </form>
//   );
// };

// export default AddPickupLocation;