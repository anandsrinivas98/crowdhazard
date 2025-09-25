import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Circle, useMap } from 'react-leaflet';
import { useDropzone } from 'react-dropzone';
import { 
  MapPin, 
  Camera, 
  AlertTriangle, 
  Upload, 
  CheckCircle, 
  XCircle,
  Send,
  Image as ImageIcon
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const hazardTypes = [
  { value: 'oil_spill', label: 'Oil Spill', color: 'bg-black' },
  { value: 'plastic_waste', label: 'Plastic Waste', color: 'bg-blue-500' },
  { value: 'shipwreck', label: 'Shipwreck', color: 'bg-gray-600' },
  { value: 'chemical_spill', label: 'Chemical Spill', color: 'bg-red-500' },
  { value: 'marine_litter', label: 'Marine Litter', color: 'bg-green-500' },
  { value: 'other', label: 'Other', color: 'bg-purple-500' }
];

const MapClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click: (e) => {
      onLocationSelect([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
};

// Reliable fly-to controller using react-leaflet's useMap
const FlyToLocation = ({ center, zoom = 17 }) => {
  const map = useMap();
  useEffect(() => {
    if (!center) return;
    // Ensure map sizes are correct before animating
    setTimeout(() => {
      try {
        map.invalidateSize();
        map.flyTo(center, zoom, { duration: 0.9 });
      } catch (_) {
        map.setView(center, zoom);
      }
    }, 50);
  }, [center, zoom, map]);
  return null;
};

const ReportHazard = () => {
  const { submitHazard, loading } = useApp();
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    location: null,
    images: []
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const mapRef = useRef();
  const [map, setMap] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [showLocateFx, setShowLocateFx] = useState(false);

  // Fly/zoom whenever a location is chosen (click or geolocation)
  useEffect(() => {
    if (!map || !formData.location) return;
    const [lat, lng] = formData.location;
    // Two-step smooth zoom to ensure animation is visible on all browsers
    try {
      map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.5 });
      const id = setTimeout(() => map.flyTo([lat, lng], 17, { duration: 0.9 }), 550);
      return () => clearTimeout(id);
    } catch (_) {
      map.setView([lat, lng], 17);
    }
  }, [formData.location, map]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: 5,
    onDrop: (acceptedFiles) => {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...acceptedFiles]
      }));
    }
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleLocationSelect = (latlng) => {
    setFormData(prev => ({
      ...prev,
      location: latlng
    }));
    
    if (errors.location) {
      setErrors(prev => ({
        ...prev,
        location: ''
      }));
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        handleLocationSelect([latitude, longitude]);
        setUserLocation([latitude, longitude]);
        setAccuracy(position.coords.accuracy || null);
        if (map) {
          // Smooth zoom-in sequence to focused level
          map.flyTo([latitude, longitude], 14, { duration: 0.5 });
          setTimeout(() => map.flyTo([latitude, longitude], 17, { duration: 0.9 }), 550);
        }
        setIsLocating(false);
        setShowLocateFx(true);
        setTimeout(() => setShowLocateFx(false), 3000);
        toast.success('Location detected');
      },
      (error) => {
        setIsLocating(false);
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission denied'
            : 'Unable to retrieve your location';
        toast.error(message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.type) newErrors.type = 'Please select a hazard type';
    if (!formData.description.trim()) newErrors.description = 'Please provide a description';
    if (!formData.location) newErrors.location = 'Please select a location on the map';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await submitHazard(formData);
      setSuccess(true);
      toast.success('Hazard report submitted successfully!');
      
      // Reset form
      setFormData({
        type: '',
        description: '',
        location: null,
        images: []
      });
      
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 to-wave-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Report Ocean Hazard
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Help protect our oceans by reporting hazards you encounter. 
            Your report will be shared with authorities and the community.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Hazard Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Hazard Type *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {hazardTypes.map((type) => (
                    <motion.button
                      key={type.value}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleInputChange({ target: { name: 'type', value: type.value } })}
                      className={`p-3 rounded-lg border-2 transition-all duration-300 ${
                        formData.type === type.value
                          ? 'border-ocean-500 bg-ocean-50'
                          : 'border-gray-200 hover:border-ocean-300'
                      } ${errors.type ? 'border-red-500' : ''}`}
                    >
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${type.color}`} />
                        <span className="text-sm font-medium">{type.label}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
                {errors.type && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 flex items-center"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    {errors.type}
                  </motion.p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 transition-all duration-300 ${
                    errors.description ? 'border-red-500' : 'border-gray-200'
                  }`}
                  placeholder="Describe the hazard in detail..."
                />
                {errors.description && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 flex items-center"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    {errors.description}
                  </motion.p>
                )}
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Photos (Optional)
                </label>
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-300 ${
                    isDragActive
                      ? 'border-ocean-500 bg-ocean-50'
                      : 'border-gray-300 hover:border-ocean-400'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">
                    {isDragActive
                      ? 'Drop images here...'
                      : 'Drag & drop images or click to select'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Max 5 images, JPG/PNG/GIF
                  </p>
                </div>

                {/* Image Preview */}
                <AnimatePresence>
                  {formData.images.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 grid grid-cols-2 gap-2"
                    >
                      {formData.images.map((image, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className="relative"
                        >
                          <img
                            src={URL.createObjectURL(image)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Location Error */}
              {errors.location && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center"
                >
                  <XCircle className="h-5 w-5 text-red-500 mr-2" />
                  <span className="text-red-700">{errors.location}</span>
                </motion.div>
              )}

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-ocean-500 to-wave-500 text-white font-semibold py-4 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5 mr-2" />
                    Submit Report
                  </>
                )}
              </motion.button>
            </form>

            {/* Success Message */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center"
                >
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-green-700 font-medium">
                    Report submitted successfully! Thank you for helping protect our oceans.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Map Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Select Location
              </h3>
              <p className="text-sm text-gray-600">
                Click on the map to mark the hazard location, or use your current location.
              </p>
              <div className="mt-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleUseMyLocation}
                  disabled={isLocating}
                  className="inline-flex items-center px-4 py-2 text-sm rounded-lg bg-gradient-to-r from-ocean-500 to-wave-500 text-white shadow hover:shadow-md disabled:opacity-60"
                >
                  {isLocating ? (
                    <>
                      <motion.span
                        className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Locating...
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4 mr-2" />
                      Use My Location
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            <div className="h-96 rounded-lg overflow-hidden relative">
              <MapContainer
                center={[0, 0]}
                zoom={2}
                style={{ height: '100%', width: '100%' }}
                ref={mapRef}
                whenCreated={setMap}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <MapClickHandler onLocationSelect={handleLocationSelect} />
                {/* Fly to whenever a location is set */}
                <FlyToLocation center={formData.location || userLocation} zoom={17} />
                {/* User location highlight */}
                {userLocation && (
                  <>
                    {/* Accuracy circle (meters) */}
                    {accuracy && accuracy < 1000 && (
                      <Circle
                        center={userLocation}
                        pathOptions={{ color: '#0ea5e9', fillColor: '#0ea5e9', fillOpacity: 0.08 }}
                        radius={Math.max(accuracy, 40)}
                      />
                    )}
                    {/* Pulsing dot */}
                    <Marker position={userLocation} icon={L.divIcon({
                      className: 'custom-user-dot',
                      html: `
                        <div class="pulse-wrapper">
                          <div class="pulse-ring ${showLocateFx ? 'show' : ''}"></div>
                          <div class="pulse-dot"></div>
                        </div>
                      `,
                      iconSize: [20, 20],
                      iconAnchor: [10, 10]
                    })} />
                  </>
                )}
                {formData.location && (
                  <Marker position={formData.location}>
                    <Popup>
                      <div className="text-center">
                        <AlertTriangle className="h-6 w-6 text-red-500 mx-auto mb-2" />
                        <p className="font-semibold">Hazard Location</p>
                        <p className="text-sm text-gray-600">
                          {formData.location[0].toFixed(4)}, {formData.location[1].toFixed(4)}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                )}
              </MapContainer>
              {/* In-map floating action button for using current location */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleUseMyLocation}
                disabled={isLocating}
                className="absolute top-3 right-3 z-[1000] inline-flex items-center px-3 py-2 rounded-lg shadow-lg bg-white/90 backdrop-blur text-ocean-700 hover:bg-white transition disabled:opacity-60"
                title="Use my location"
              >
                {isLocating ? (
                  <motion.span
                    className="w-4 h-4 mr-2 border-2 border-ocean-500 border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                ) : (
                  <MapPin className="h-4 w-4 mr-2" />
                )}
                <span className="text-sm font-medium">Locate</span>
              </motion.button>
            </div>

            {formData.location && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-ocean-50 border border-ocean-200 rounded-lg"
              >
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-ocean-500 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-ocean-700">Location Selected</p>
                    <p className="text-xs text-ocean-600">
                      {formData.location[0].toFixed(4)}, {formData.location[1].toFixed(4)}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ReportHazard;
