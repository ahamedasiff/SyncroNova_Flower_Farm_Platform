import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const backendUrl = 'http://localhost:5000';

const Login = () => {
  const navigate = useNavigate();
  const [currentState, setCurrentState] = useState('Login');
  const [userType, setUserType] = useState('retail'); // 'retail' or 'wholesale'
  const [loading, setLoading] = useState(false);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [abn, setAbn] = useState('');



  // Check if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/');
    }
  }, [navigate]);


  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);


    try {
      if (currentState === 'Sign Up') {
        // Register new user
        const registerData = {
          firstName: firstName,
          lastName: lastName,
          email: email,
          password: password,
          phone: phone,
          userType: userType,
          ...(userType === 'wholesale' && {
            companyName: companyName,
            abn: abn,
          }),
        };

        const response = await axios.post(
          backendUrl + '/api/user/register',
          registerData
        );

        if (response.data.success) {
          const { token, user } = response.data;
          
          // Store token and user info
          localStorage.setItem('token', token);
          localStorage.setItem('userType', user.userType);
          localStorage.setItem('userId', user.id);
          localStorage.setItem('userEmail', user.email);
          
          if (user.firstName) {
            localStorage.setItem('userName', `${user.firstName} ${user.lastName || ''}`.trim());
          }

          toast.success(response.data.message || 'Account created successfully!');
          
          // Reset form
          resetForm();
          
          // Navigate to home
          navigate('/');
        } else {
          toast.error(response.data.message);
        }
      } else {
        // Login existing user
        const loginData = {
          email: email,
          password: password,
        };

        const response = await axios.post(
          backendUrl + '/api/user/login',
          loginData
        );

        if (response.data.success) {
          const { token, user } = response.data;
          
          // Store token and user info
          localStorage.setItem('token', token);
          localStorage.setItem('userType', user.userType);
          localStorage.setItem('userId', user.id);
          localStorage.setItem('userEmail', user.email);
          
          if (user.firstName) {
            localStorage.setItem('userName', `${user.firstName} ${user.lastName || ''}`.trim());
          }

          toast.success(response.data.message || 'Logged in successfully!');
          
          // Reset form
          resetForm();
          
          // Navigate to home
          navigate('/');
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      
      if (error.response) {
        // Server responded with error
        toast.error(error.response.data.message || 'Authentication failed');
      } else if (error.request) {
        // Request made but no response
        toast.error('Cannot connect to server. Please try again.');
      } else {
        // Other errors
        toast.error(error.message || 'An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setCompanyName('');
    setAbn('');
  };

  const toggleState = () => {
    setCurrentState(currentState === 'Login' ? 'Sign Up' : 'Login');
    resetForm();
  };
   
  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800"
    >
      {/* Header */}
      <div className="inline-flex items-center gap-2 mb-2 mt-10">
        <p className="prata-regular text-3xl">{currentState}</p>
        <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
      </div>

      {/* User Type Toggle */}
      <div className="w-full mb-2">
        <p className="text-sm text-gray-600 mb-3 text-center font-medium">
          Account Type
        </p>
        <div className="flex gap-3 w-full">
          <button
            type="button"
            onClick={() => setUserType('retail')}
            className={`flex-1 py-2 px-4 rounded transition-all text-sm font-medium ${
              userType === 'retail'
                ? 'bg-black text-white'
                : 'bg-white text-gray-700 border border-gray-800 hover:bg-gray-50'
            }`}
          >
            Retail
          </button>
          <button
            type="button"
            onClick={() => setUserType('wholesale')}
            className={`flex-1 py-2 px-4 rounded transition-all text-sm font-medium ${
              userType === 'wholesale'
                ? 'bg-black text-white'
                : 'bg-white text-gray-700 border border-gray-800 hover:bg-gray-50'
            }`}
          >
            Wholesale
          </button>
        </div>
        {userType === 'wholesale' && (
          <p className="text-xs text-gray-500 mt-2 text-center">
            For business accounts with ABN
          </p>
        )}
      </div>

      {/* Sign Up Fields */}
      {currentState === 'Sign Up' && (
        <>
          <div className="w-full flex gap-3">
            <input
              onChange={(e) => setFirstName(e.target.value)}
              value={firstName}
              type="text"
              className="flex-1 px-3 py-2 border border-gray-800"
              placeholder="First Name"
              required
            />
            <input
              onChange={(e) => setLastName(e.target.value)}
              value={lastName}
              type="text"
              className="flex-1 px-3 py-2 border border-gray-800"
              placeholder="Last Name"
            />
          </div>
          <input
            onChange={(e) => setPhone(e.target.value)}
            value={phone}
            type="tel"
            className="w-full px-3 py-2 border border-gray-800"
            placeholder="Phone Number"
            required
          />

          {/* Wholesale-specific fields */}
          {userType === 'wholesale' && (
            <>
              <input
                onChange={(e) => setCompanyName(e.target.value)}
                value={companyName}
                type="text"
                className="w-full px-3 py-2 border border-gray-800"
                placeholder="Company Name"
                required
              />
              <input
                onChange={(e) => setAbn(e.target.value)}
                value={abn}
                type="text"
                className="w-full px-3 py-2 border border-gray-800"
                placeholder="ABN (Australian Business Number)"
                required
                pattern="[0-9]{11}"
                title="ABN must be 11 digits"
                maxLength={11}
              />
              <p className="text-xs text-gray-500 mt-[-8px]">
                Enter 11-digit ABN without spaces
              </p>
            </>
          )}
        </>
      )}

      {/* Common Fields */}
      <input
        onChange={(e) => setEmail(e.target.value)}
        value={email}
        type="email"
        className="w-full px-3 py-2 border border-gray-800"
        placeholder="Email"
        required
      />
      <input
        onChange={(e) => setPassword(e.target.value)}
        value={password}
        type="password"
        className="w-full px-3 py-2 border border-gray-800"
        placeholder="Password"
        required
      />
      {currentState === 'Sign Up' && (
        <p className="text-xs text-gray-500 mt-[-8px] w-full">
          Password must be at least 6 characters
        </p>
      )}

      {/* Additional Options */}
      <div className="w-full flex justify-between text-sm mt-[-8px]">
        <p className="cursor-pointer hover:underline">Forgot Your Password?</p>
        {currentState === 'Login' ? 
          (<p onClick={toggleState} className='cursor-pointer hover:underline'>Create Account</p>)
          : (
            <p onClick={toggleState} className='cursor-pointer hover:underline'>Create Account</p>
          )
        }
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="bg-black text-white font-light px-8 py-2 mt-4 hover:bg-gray-800 transition-all"
      >
        {currentState === 'Login' ? 'Sign In' : 'Sign Up'}
      </button>

      {/* Info Message */}
      {currentState === 'Sign Up' && (
        <p className="text-xs text-gray-500 text-center mt-2 max-w-xs">
          By creating an account, you agree to our Terms of Service and Privacy
          Policy
        </p>
      )}

      {/* Benefits Section */}
      <div className="w-full mt-8 pt-6 border-t border-gray-300">
        <p className="text-sm font-medium text-gray-900 mb-3 text-center">
          {userType === 'retail' ? 'Retail Benefits' : 'Wholesale Benefits'}
        </p>
        <ul className="space-y-2 text-xs text-gray-600">
          {userType === 'retail' ? (
            <>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Easy online ordering and pickup</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Access to subscription plans</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Track your order history</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Save favorite pickup locations</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Wholesale pricing on bulk orders</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Scheduled pickup time slots</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Dedicated account manager</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Priority order processing</span>
              </li>
            </>
          )}
        </ul>
      </div>
    </form>
  );
};

export default Login;

// import React, { useContext, useEffect, useState } from 'react'
// import { ShopContxt } from '../context/ShopContext'
// import axios from 'axios'
// import { toast } from 'react-toastify'

// const Login = () => {

//   const [currentState, setCurrentState] = useState('Login')
//   const { backendUrl, token , setToken, navigate }= useContext(ShopContxt)

//   const [name, setName] = useState('')
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')


//   const handleSubmit = async (event) => {
//     event.preventDefault()
//     // Handle login or signup logic here
//     console.log(backendUrl)
//     try {
//       if (currentState === 'Sign Up') {
        
//         const response = await axios.post(backendUrl + '/api/user/register', {name, email, password})
    
//         if (response.status == 201) {
//           setToken(response.data)
//           localStorage.setItem('token', response.data)
//         } else {
//           toast.error(response.data.message)
//         }
        
//       } else {
//           const response = await axios.post(backendUrl + '/api/user/login', {email, password})
//           if (response.status == 200) {
//             setToken(response.data.token)
//             localStorage.setItem('token', response.data.token)
//           } else {
//               toast.error(response.data.message)
//           }          
//       }
//     } catch (error) {
//       console.log(error)
//       toast.error(error.message)
//     }
//     // console.log('Form submitted')
//   }

//   useEffect(() => {
//     if (token) {
//       navigate('/')
//     }
//   }, [token])

//   return (
//     <form onSubmit={handleSubmit} className='flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800'>
//       <div className='inline-flex items-center gap-2 mb-2 mt-10'>
//         <p className='prata-regular text-3xl'>{currentState}</p>  
//         <hr className='border-none h-[1.5px] w-8 bg-gray-800'/>
//       </div>   
      
//       {currentState === 'Login' ? '' : 
//       <input onChange={(e) => setName(e.target.value)} type="text" className='w-full px-3 py-2 border border-gray-800' placeholder='Name' required/>}
//       <input onChange={(e) => setEmail(e.target.value)} type="email" className='w-full px-3 py-2 border border-gray-800' placeholder='Email' required/>   
//       <input onChange={(e) => setPassword(e.target.value)} type="password" className='w-full px-3 py-2 border border-gray-800' placeholder='Password' required/>   

//       <div className='w-full flex justify-between text-sm mt-[-8px]'>
//         <p className='cursor-pointer'>Forgot Your Password?</p>
//         {
//           currentState === 'Login' ? 
//           <p onClick={() => setCurrentState('Sign Up')} className='cursor-pointer '>Create Account</p> : 
//           <p onClick={() => setCurrentState('Login')} className='cursor-pointer '>Login Here</p>
//         }
//       </div>

//       <button className='bg-black text-white font-light px-8 py-2 mt-4'>{currentState === 'Login' ? 'Sign In' : 'Sign Up'}</button>

//     </form>
//   )
// }

// export default Login
