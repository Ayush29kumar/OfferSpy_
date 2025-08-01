import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  CameraIcon,
  MapPinIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const SubmitOffer = () => {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      offerType: 'percentage_off',
    },
  });

  // Get current location
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    setLocationLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setLocation(coords);
          setValue('latitude', coords.latitude);
          setValue('longitude', coords.longitude);
          setLocationLoading(false);
          
          // Reverse geocoding to get address
          reverseGeocode(coords.latitude, coords.longitude);
        },
        (error) => {
          console.error('Location error:', error);
          setLocationLoading(false);
          toast.error('Unable to get location. Please enable location services.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      );
    } else {
      setLocationLoading(false);
      toast.error('Geolocation is not supported by this browser.');
    }
  };

  const reverseGeocode = async (lat, lng) => {
    try {
      // Using a free geocoding service (you can replace with Google Maps API)
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      const data = await response.json();
      
      if (data.locality && data.countryName) {
        const address = `${data.locality}, ${data.principality || data.countryName}`;
        setValue('address', address);
      }
    } catch (error) {
      console.error('Reverse geocoding failed:', error);
    }
  };

  // Image dropzone configuration
  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size must be less than 10MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }

      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    multiple: false,
  });

  // Submit offer mutation
  const submitOfferMutation = useMutation(
    (formData) => axios.post('/api/offers/submit', formData),
    {
      onSuccess: (response) => {
        toast.success('Offer submitted successfully! It will be reviewed shortly.');
        navigate('/dashboard');
      },
      onError: (error) => {
        const message = error.response?.data?.message || 'Failed to submit offer';
        toast.error(message);
      },
    }
  );

  const onSubmit = (data) => {
    if (!selectedImage) {
      toast.error('Please select an image');
      return;
    }

    if (!location) {
      toast.error('Location is required. Please allow location access.');
      return;
    }

    // Create FormData for file upload
    const formData = new FormData();
    formData.append('image', selectedImage);
    
    // Add all form fields
    Object.keys(data).forEach((key) => {
      if (data[key] !== undefined && data[key] !== '') {
        formData.append(key, data[key]);
      }
    });

    submitOfferMutation.mutate(formData);
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Submit New Offer</h1>
            <p className="mt-2 text-gray-600">
              Share a store offer with the community and earn points for verified submissions.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offer Image *
              </label>
              
              {!imagePreview ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isDragActive
                      ? 'border-blue-400 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  <CameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg text-gray-600 mb-2">
                    {isDragActive ? 'Drop the image here' : 'Take or upload a photo'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, WEBP up to 10MB
                  </p>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Offer preview"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  {...register('productName', { required: 'Product name is required' })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., iPhone 15, Nike Shoes"
                />
                {errors.productName && (
                  <p className="mt-1 text-sm text-red-600">{errors.productName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Store Name *
                </label>
                <input
                  type="text"
                  {...register('storeName', { required: 'Store name is required' })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Walmart, Target, Best Buy"
                />
                {errors.storeName && (
                  <p className="mt-1 text-sm text-red-600">{errors.storeName.message}</p>
                )}
              </div>
            </div>

            {/* Offer Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offer Type *
              </label>
              <select
                {...register('offerType', { required: 'Offer type is required' })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="percentage_off">Percentage Off</option>
                <option value="buy_one_get_one">Buy One Get One</option>
                <option value="flat_discount">Flat Discount</option>
                <option value="buy_x_get_y">Buy X Get Y</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offer Description *
              </label>
              <input
                type="text"
                {...register('offerText', { required: 'Offer description is required' })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 50% off, Buy 1 Get 1 Free, Flat ₹500 off"
              />
              {errors.offerText && (
                <p className="mt-1 text-sm text-red-600">{errors.offerText.message}</p>
              )}
            </div>

            {/* Price Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Original Price (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('originalPrice')}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="₹1000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discounted Price (Optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('discountedPrice')}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="₹500"
                />
              </div>
            </div>

            {/* Expiry Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Offer Expiry Date (Optional)
              </label>
              <input
                type="date"
                {...register('expiryDate')}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {/* Location Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="flex items-center space-x-2 mb-2">
                <MapPinIcon className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-600">
                  {locationLoading ? (
                    'Getting location...'
                  ) : location ? (
                    <span className="text-green-600 flex items-center">
                      <CheckCircleIcon className="h-4 w-4 mr-1" />
                      Location captured
                    </span>
                  ) : (
                    <span className="text-red-600 flex items-center">
                      <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                      Location required
                    </span>
                  )}
                </span>
              </div>
              
              <input
                type="text"
                {...register('address')}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Store address (auto-filled from location)"
                readOnly
              />
              
              {!location && (
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                  disabled={locationLoading}
                >
                  {locationLoading ? 'Getting location...' : 'Get my location'}
                </button>
              )}
            </div>

            {/* Hidden location fields */}
            <input type="hidden" {...register('latitude')} />
            <input type="hidden" {...register('longitude')} />

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitOfferMutation.isLoading || !selectedImage || !location}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {submitOfferMutation.isLoading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {submitOfferMutation.isLoading ? 'Submitting...' : 'Submit Offer'}
              </button>
            </div>
          </form>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            Tips for Better Submissions
          </h3>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Take clear, well-lit photos showing the entire offer clearly</span>
            </li>
            <li className="flex items-start">
              <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Include store name, product details, and offer terms in the image</span>
            </li>
            <li className="flex items-start">
              <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Submit offers within 48 hours of seeing them in-store</span>
            </li>
            <li className="flex items-start">
              <CheckCircleIcon className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Double-check that your location is accurate for better verification</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SubmitOffer;

