import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const backendUrl = 'http://localhost:5000'; // Defined locally

const ListPickupLocations = ({ token }) => {
  const [locations, setLocations] = useState([]);
  const [editingLocation, setEditingLocation] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Form states for editing
  const [editForm, setEditForm] = useState({
    name: '',
    streetAddress: '',
    suburb: '',
    state: 'NSW',
    postcode: '',
    country: 'Australia',
    description: '',
    contactPhone: '',
    isActive: true,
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

  // Fetch all pickup locations
  const fetchLocations = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/pickup-location/list-all'
      //   {
      //   // headers: { token },
      // }
    );

      if (response.data.success) {
        setLocations(response.data.locations);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Delete location
  const deleteLocation = async (id) => {
    if (!window.confirm('Are you sure you want to delete this pickup location?')) {
      return;
    }

    try {
      const response = await axios.post(backendUrl + `/api/pickup-location/remove/${id}`, 
      //   {
      //   // headers: { token },
      // }
    );

      if (response.data.success) {
        toast.success(response.data.message);
        await fetchLocations();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Open edit modal
  const openEditModal = (location) => {
    setEditingLocation(location);
    setEditForm({
      name: location.name,
      streetAddress: location.streetAddress,
      suburb: location.suburb,
      state: location.state,
      postcode: location.postcode,
      country: location.country || 'Australia',
      description: location.description || '',
      contactPhone: location.contactPhone || '',
      isActive: location.isActive,
      operatingHours: location.operatingHours || {
        monday: '09:00-17:00',
        tuesday: '09:00-17:00',
        wednesday: '09:00-17:00',
        thursday: '09:00-17:00',
        friday: '09:00-17:00',
        saturday: '09:00-13:00',
        sunday: 'Closed',
      },
    });
    setShowEditModal(true);
  };

  // Close edit modal
  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingLocation(null);
  };

  // Handle edit form change
  const handleEditFormChange = (field, value) => {
    setEditForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle operating hours change
  const handleOperatingHoursChange = (day, value) => {
    setEditForm((prev) => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [day]: value,
      },
    }));
  };

  // Update location
  const updateLocation = async (e) => {
    e.preventDefault();

    try {
      const updateData = {
        ...editForm,
        operatingHours: JSON.stringify(editForm.operatingHours),
      };

      const response = await axios.post(
        backendUrl + `/api/pickup-location/update/${editingLocation.id}`,
        updateData
        // { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        closeEditModal();
        await fetchLocations();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Format operating hours for display
  const formatOperatingHours = (hours) => {
    if (!hours || typeof hours !== 'object') return 'Not set';
    
    const daysToShow = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const formattedDays = daysToShow
      .map((day) => {
        const time = hours[day] || 'Not set';
        return `${day.charAt(0).toUpperCase() + day.slice(1)}: ${time}`;
      })
      .join(', ');
    
    return formattedDays;
  };

  // Toggle active status
  const toggleActiveStatus = async (id, currentStatus) => {
    try {
      const response = await axios.put(
        backendUrl + `/api/pickup-location/update/${id}`,
        { isActive: !currentStatus },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(`Location ${!currentStatus ? 'activated' : 'deactivated'}`);
        await fetchLocations();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  return (
    <>
      <div className="mb-4">
        <p className="text-lg font-medium">Pickup Locations</p>
        <p className="text-sm text-gray-600 mt-1">
          Total: {locations.length} location{locations.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {/* List Table Title */}
        <div className="hidden md:grid grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] items-center py-1 px-2 border bg-gray-100 text-sm">
          <b>Name</b>
          <b>Address</b>
          <b>State</b>
          <b>Phone</b>
          <b>Status</b>
          <b className="text-center">Actions</b>
        </div>

        {/* Location List */}
        {locations.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            No pickup locations found
          </div>
        ) : (
          locations.map((location, index) => (
            <div
              className="grid grid-cols-1 md:grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] items-center gap-2 py-3 px-2 border text-sm"
              key={index}
            >
              {/* Name */}
              <div>
                <p className="font-medium">{location.name}</p>
                <p className="text-xs text-gray-500 mt-1">{location.suburb}</p>
              </div>

              {/* Address */}
              <div className="text-xs">
                <p>{location.streetAddress}</p>
                <p className="text-gray-500">
                  {location.suburb}, {location.state} {location.postcode}
                </p>
              </div>

              {/* State */}
              <p className="font-medium">{location.state}</p>

              {/* Phone */}
              <p className="text-xs">{location.contactPhone || '-'}</p>

              {/* Status */}
              <div>
                <button
                  onClick={() => toggleActiveStatus(location.id, location.isActive)}
                  className={`px-2 py-1 rounded text-xs ${
                    location.isActive
                      ? 'bg-green-100 text-green-600'
                      : 'bg-red-100 text-red-600'
                  }`}
                >
                  {location.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => openEditModal(location)}
                  className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteLocation(location.id)}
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-medium">Edit Pickup Location</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={updateLocation} className="space-y-4">
              {/* Location Name */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Location Name <span className="text-red-500">*</span>
                </label>
                <input
                  onChange={(e) => handleEditFormChange('name', e.target.value)}
                  value={editForm.name}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="text"
                  required
                />
              </div>

              {/* Street Address */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  Street Address <span className="text-red-500">*</span>
                </label>
                <input
                  onChange={(e) => handleEditFormChange('streetAddress', e.target.value)}
                  value={editForm.streetAddress}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="text"
                  required
                />
              </div>

              {/* Suburb, State, Postcode */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Suburb <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={(e) => handleEditFormChange('suburb', e.target.value)}
                    value={editForm.suburb}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    type="text"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    onChange={(e) => handleEditFormChange('state', e.target.value)}
                    value={editForm.state}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    required
                  >
                    {australianStates.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Postcode <span className="text-red-500">*</span>
                  </label>
                  <input
                    onChange={(e) => handleEditFormChange('postcode', e.target.value)}
                    value={editForm.postcode}
                    className="w-full px-3 py-2 border border-gray-300 rounded"
                    type="text"
                    pattern="[0-9]{4}"
                    title="Please enter a 4-digit postcode"
                    required
                  />
                </div>
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-sm font-medium mb-1">Contact Phone</label>
                <input
                  onChange={(e) => handleEditFormChange('contactPhone', e.target.value)}
                  value={editForm.contactPhone}
                  className="w-full px-3 py-2 border border-gray-300 rounded"
                  type="tel"
                  placeholder="+61 400 000 000"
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
                  placeholder="Additional details about the pickup location..."
                />
              </div>

              {/* Operating Hours */}
              <div className="border border-gray-300 p-3 rounded">
                <p className="font-medium mb-2 text-sm">Operating Hours</p>
                <p className="text-xs text-gray-500 mb-3">
                  Use format: 09:00-17:00 or type "Closed" for closed days
                </p>
                <div className="space-y-2">
                  {daysOfWeek.map((day) => (
                    <div key={day} className="flex items-center gap-2">
                      <label className="capitalize w-24 text-xs font-medium">
                        {day}:
                      </label>
                      <input
                        onChange={(e) =>
                          handleOperatingHoursChange(day, e.target.value)
                        }
                        value={editForm.operatingHours[day]}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                        type="text"
                        placeholder="09:00-17:00 or Closed"
                      />
                    </div>
                  ))}
                </div>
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
                  Location is active (visible to customers)
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-black text-white rounded hover:bg-gray-800"
                >
                  Update Location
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

export default ListPickupLocations;
// import axios from 'axios';
// import React, { useEffect, useState } from 'react';
// import { backendUrl } from '../App';
// import { toast } from 'react-toastify';

// const ListPickupLocations = ({ token }) => {
//   const [locations, setLocations] = useState([]);
//   const [editingLocation, setEditingLocation] = useState(null);
//   const [showEditModal, setShowEditModal] = useState(false);

//   // Form states for editing
//   const [editForm, setEditForm] = useState({
//     name: '',
//     streetAddress: '',
//     suburb: '',
//     state: 'NSW',
//     postcode: '',
//     country: 'Australia',
//     description: '',
//     contactPhone: '',
//     isActive: true,
//     operatingHours: {
//       monday: '09:00-17:00',
//       tuesday: '09:00-17:00',
//       wednesday: '09:00-17:00',
//       thursday: '09:00-17:00',
//       friday: '09:00-17:00',
//       saturday: '09:00-13:00',
//       sunday: 'Closed',
//     },
//   });

//   const australianStates = ['NSW', 'VIC', 'QLD', 'SA', 'WA', 'TAS', 'NT', 'ACT'];
//   const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

//   // Fetch all pickup locations
//   const fetchLocations = async () => {
//     try {
//       const response = await axios.get(backendUrl + '/api/pickup-location/list-all', {
//         headers: { token },
//       });

//       if (response.data.success) {
//         setLocations(response.data.locations);
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   // Delete location
//   const deleteLocation = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this pickup location?')) {
//       return;
//     }

//     try {
//       const response = await axios.delete(backendUrl + `/api/pickup-location/remove/${id}`, {
//         headers: { token },
//       });

//       if (response.data.success) {
//         toast.success(response.data.message);
//         await fetchLocations();
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   // Open edit modal
//   const openEditModal = (location) => {
//     setEditingLocation(location);
//     setEditForm({
//       name: location.name,
//       streetAddress: location.streetAddress,
//       suburb: location.suburb,
//       state: location.state,
//       postcode: location.postcode,
//       country: location.country || 'Australia',
//       description: location.description || '',
//       contactPhone: location.contactPhone || '',
//       isActive: location.isActive,
//       operatingHours: location.operatingHours || {
//         monday: '09:00-17:00',
//         tuesday: '09:00-17:00',
//         wednesday: '09:00-17:00',
//         thursday: '09:00-17:00',
//         friday: '09:00-17:00',
//         saturday: '09:00-13:00',
//         sunday: 'Closed',
//       },
//     });
//     setShowEditModal(true);
//   };

//   // Close edit modal
//   const closeEditModal = () => {
//     setShowEditModal(false);
//     setEditingLocation(null);
//   };

//   // Handle edit form change
//   const handleEditFormChange = (field, value) => {
//     setEditForm((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   // Handle operating hours change
//   const handleOperatingHoursChange = (day, value) => {
//     setEditForm((prev) => ({
//       ...prev,
//       operatingHours: {
//         ...prev.operatingHours,
//         [day]: value,
//       },
//     }));
//   };

//   // Update location
//   const updateLocation = async (e) => {
//     e.preventDefault();

//     try {
//       const updateData = {
//         ...editForm,
//         operatingHours: JSON.stringify(editForm.operatingHours),
//       };

//       const response = await axios.put(
//         backendUrl + `/api/pickup-location/update/${editingLocation.id}`,
//         updateData,
//         { headers: { token } }
//       );

//       if (response.data.success) {
//         toast.success(response.data.message);
//         closeEditModal();
//         await fetchLocations();
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   // Format operating hours for display
//   const formatOperatingHours = (hours) => {
//     if (!hours || typeof hours !== 'object') return 'Not set';
    
//     const daysToShow = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
//     const formattedDays = daysToShow
//       .map((day) => {
//         const time = hours[day] || 'Not set';
//         return `${day.charAt(0).toUpperCase() + day.slice(1)}: ${time}`;
//       })
//       .join(', ');
    
//     return formattedDays;
//   };

//   // Toggle active status
//   const toggleActiveStatus = async (id, currentStatus) => {
//     try {
//       const response = await axios.put(
//         backendUrl + `/api/pickup-location/update/${id}`,
//         { isActive: !currentStatus },
//         { headers: { token } }
//       );

//       if (response.data.success) {
//         toast.success(`Location ${!currentStatus ? 'activated' : 'deactivated'}`);
//         await fetchLocations();
//       } else {
//         toast.error(response.data.message);
//       }
//     } catch (error) {
//       console.log(error);
//       toast.error(error.message);
//     }
//   };

//   useEffect(() => {
//     fetchLocations();
//   }, []);

//   return (
//     <>
//       <div className="mb-4">
//         <p className="text-lg font-medium">Pickup Locations</p>
//         <p className="text-sm text-gray-600 mt-1">
//           Total: {locations.length} location{locations.length !== 1 ? 's' : ''}
//         </p>
//       </div>

//       <div className="flex flex-col gap-2">
//         {/* List Table Title */}
//         <div className="hidden md:grid grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] items-center py-1 px-2 border bg-gray-100 text-sm">
//           <b>Name</b>
//           <b>Address</b>
//           <b>State</b>
//           <b>Phone</b>
//           <b>Status</b>
//           <b className="text-center">Actions</b>
//         </div>

//         {/* Location List */}
//         {locations.length === 0 ? (
//           <div className="text-center py-10 text-gray-500">
//             No pickup locations found
//           </div>
//         ) : (
//           locations.map((location, index) => (
//             <div
//               className="grid grid-cols-1 md:grid-cols-[2fr_2fr_1fr_1fr_1fr_2fr] items-center gap-2 py-3 px-2 border text-sm"
//               key={index}
//             >
//               {/* Name */}
//               <div>
//                 <p className="font-medium">{location.name}</p>
//                 <p className="text-xs text-gray-500 mt-1">{location.suburb}</p>
//               </div>

//               {/* Address */}
//               <div className="text-xs">
//                 <p>{location.streetAddress}</p>
//                 <p className="text-gray-500">
//                   {location.suburb}, {location.state} {location.postcode}
//                 </p>
//               </div>

//               {/* State */}
//               <p className="font-medium">{location.state}</p>

//               {/* Phone */}
//               <p className="text-xs">{location.contactPhone || '-'}</p>

//               {/* Status */}
//               <div>
//                 <button
//                   onClick={() => toggleActiveStatus(location.id, location.isActive)}
//                   className={`px-2 py-1 rounded text-xs ${
//                     location.isActive
//                       ? 'bg-green-100 text-green-600'
//                       : 'bg-red-100 text-red-600'
//                   }`}
//                 >
//                   {location.isActive ? 'Active' : 'Inactive'}
//                 </button>
//               </div>

//               {/* Actions */}
//               <div className="flex gap-2 justify-center">
//                 <button
//                   onClick={() => openEditModal(location)}
//                   className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
//                 >
//                   Edit
//                 </button>
//                 <button
//                   onClick={() => deleteLocation(location.id)}
//                   className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
//                 >
//                   Delete
//                 </button>
//               </div>
//             </div>
//           ))
//         )}
//       </div>

//       {/* Edit Modal */}
//       {showEditModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-xl font-medium">Edit Pickup Location</h2>
//               <button
//                 onClick={closeEditModal}
//                 className="text-gray-500 hover:text-gray-700 text-2xl"
//               >
//                 ×
//               </button>
//             </div>

//             <form onSubmit={updateLocation} className="space-y-4">
//               {/* Location Name */}
//               <div>
//                 <label className="block text-sm font-medium mb-1">
//                   Location Name <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   onChange={(e) => handleEditFormChange('name', e.target.value)}
//                   value={editForm.name}
//                   className="w-full px-3 py-2 border border-gray-300 rounded"
//                   type="text"
//                   required
//                 />
//               </div>

//               {/* Street Address */}
//               <div>
//                 <label className="block text-sm font-medium mb-1">
//                   Street Address <span className="text-red-500">*</span>
//                 </label>
//                 <input
//                   onChange={(e) => handleEditFormChange('streetAddress', e.target.value)}
//                   value={editForm.streetAddress}
//                   className="w-full px-3 py-2 border border-gray-300 rounded"
//                   type="text"
//                   required
//                 />
//               </div>

//               {/* Suburb, State, Postcode */}
//               <div className="grid grid-cols-3 gap-3">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Suburb <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     onChange={(e) => handleEditFormChange('suburb', e.target.value)}
//                     value={editForm.suburb}
//                     className="w-full px-3 py-2 border border-gray-300 rounded"
//                     type="text"
//                     required
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     State <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     onChange={(e) => handleEditFormChange('state', e.target.value)}
//                     value={editForm.state}
//                     className="w-full px-3 py-2 border border-gray-300 rounded"
//                     required
//                   >
//                     {australianStates.map((s) => (
//                       <option key={s} value={s}>
//                         {s}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Postcode <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     onChange={(e) => handleEditFormChange('postcode', e.target.value)}
//                     value={editForm.postcode}
//                     className="w-full px-3 py-2 border border-gray-300 rounded"
//                     type="text"
//                     pattern="[0-9]{4}"
//                     required
//                   />
//                 </div>
//               </div>

//               {/* Contact Phone */}
//               <div>
//                 <label className="block text-sm font-medium mb-1">Contact Phone</label>
//                 <input
//                   onChange={(e) => handleEditFormChange('contactPhone', e.target.value)}
//                   value={editForm.contactPhone}
//                   className="w-full px-3 py-2 border border-gray-300 rounded"
//                   type="tel"
//                 />
//               </div>

//               {/* Description */}
//               <div>
//                 <label className="block text-sm font-medium mb-1">Description</label>
//                 <textarea
//                   onChange={(e) => handleEditFormChange('description', e.target.value)}
//                   value={editForm.description}
//                   className="w-full px-3 py-2 border border-gray-300 rounded"
//                   rows="3"
//                 />
//               </div>

//               {/* Operating Hours */}
//               <div className="border border-gray-300 p-3 rounded">
//                 <p className="font-medium mb-2 text-sm">Operating Hours</p>
//                 <div className="space-y-2">
//                   {daysOfWeek.map((day) => (
//                     <div key={day} className="flex items-center gap-2">
//                       <label className="capitalize w-24 text-xs font-medium">
//                         {day}:
//                       </label>
//                       <input
//                         onChange={(e) =>
//                           handleOperatingHoursChange(day, e.target.value)
//                         }
//                         value={editForm.operatingHours[day]}
//                         className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
//                         type="text"
//                       />
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Is Active */}
//               <div className="flex gap-2">
//                 <input
//                   onChange={(e) => handleEditFormChange('isActive', e.target.checked)}
//                   checked={editForm.isActive}
//                   type="checkbox"
//                   id="editIsActive"
//                 />
//                 <label className="cursor-pointer text-sm" htmlFor="editIsActive">
//                   Location is active (visible to customers)
//                 </label>
//               </div>

//               {/* Buttons */}
//               <div className="flex gap-3 pt-4">
//                 <button
//                   type="submit"
//                   className="flex-1 py-2 bg-black text-white rounded hover:bg-gray-800"
//                 >
//                   Update Location
//                 </button>
//                 <button
//                   type="button"
//                   onClick={closeEditModal}
//                   className="flex-1 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default ListPickupLocations;