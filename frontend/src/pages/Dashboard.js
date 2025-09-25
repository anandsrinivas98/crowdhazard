import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { 
  MapPin, 
  AlertTriangle, 
  Clock, 
  Eye, 
  Filter,
  Search,
  Calendar,
  TrendingUp,
  Users,
  Globe
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const hazardTypeColors = {
  oil_spill: 'bg-black',
  plastic_waste: 'bg-blue-500',
  shipwreck: 'bg-gray-600',
  chemical_spill: 'bg-red-500',
  marine_litter: 'bg-green-500',
  other: 'bg-purple-500'
};

const hazardTypeLabels = {
  oil_spill: 'Oil Spill',
  plastic_waste: 'Plastic Waste',
  shipwreck: 'Shipwreck',
  chemical_spill: 'Chemical Spill',
  marine_litter: 'Marine Litter',
  other: 'Other'
};

const MapController = ({ hazards, selectedHazard, onHazardSelect }) => {
  const map = useMap();

  useEffect(() => {
    if (hazards.length > 0) {
      const bounds = hazards.map(hazard => [hazard.latitude, hazard.longitude]);
      map.fitBounds(bounds, { padding: [20, 20] });
    }
  }, [hazards, map]);

  useEffect(() => {
    if (selectedHazard) {
      map.setView([selectedHazard.latitude, selectedHazard.longitude], 10);
    }
  }, [selectedHazard, map]);

  return null;
};

const Dashboard = () => {
  const { hazards, loading, selectedHazard, dispatch } = useApp();
  const [filters, setFilters] = useState({
    type: 'all',
    dateRange: 'all',
    severity: 'all'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('map'); // 'map' or 'list'

  const filteredHazards = hazards.filter(hazard => {
    const matchesType = filters.type === 'all' || hazard.type === filters.type;
    const matchesSearch = hazard.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleHazardSelect = (hazard) => {
    dispatch({ type: 'SET_SELECTED_HAZARD', payload: hazard });
  };

  const getHazardIcon = (type) => {
    const color = hazardTypeColors[type] || 'bg-gray-500';
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div class="w-6 h-6 ${color} rounded-full border-2 border-white shadow-lg flex items-center justify-center">
        <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clip-rule="evenodd"></path>
        </svg>
      </div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
  };

  const stats = [
    {
      title: 'Total Reports',
      value: hazards.length,
      icon: AlertTriangle,
      color: 'from-red-500 to-pink-500',
      change: '+12%'
    },
    {
      title: 'Active Hazards',
      value: hazards.filter(h => new Date(h.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length,
      icon: TrendingUp,
      color: 'from-orange-500 to-red-500',
      change: '+8%'
    },
    {
      title: 'Countries Covered',
      value: new Set(hazards.map(h => h.country || 'Unknown')).size,
      icon: Globe,
      color: 'from-blue-500 to-cyan-500',
      change: '+3'
    },
    {
      title: 'Community Members',
      value: new Set(hazards.map(h => h.reporter_id || 'Anonymous')).size,
      icon: Users,
      color: 'from-green-500 to-emerald-500',
      change: '+15%'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 to-wave-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Ocean Hazard Dashboard
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl">
            Real-time monitoring of ocean hazards reported by our global community
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-sm text-green-600 font-semibold">{stat.change}</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-gray-600">{stat.title}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search hazards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500"
              >
                <option value="all">All Types</option>
                {Object.entries(hazardTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>

              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>

              <button
                onClick={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
                className="px-4 py-3 bg-gradient-to-r from-ocean-500 to-wave-500 text-white rounded-lg hover:shadow-lg transition-all duration-300 flex items-center"
              >
                {viewMode === 'map' ? <Eye className="h-5 w-5 mr-2" /> : <MapPin className="h-5 w-5 mr-2" />}
                {viewMode === 'map' ? 'List View' : 'Map View'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map/List View */}
          <div className="lg:col-span-2">
            {viewMode === 'map' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="bg-white rounded-xl shadow-lg overflow-hidden"
              >
                <div className="h-96">
                  <MapContainer
                    center={[0, 0]}
                    zoom={2}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <MapController 
                      hazards={filteredHazards} 
                      selectedHazard={selectedHazard}
                      onHazardSelect={handleHazardSelect}
                    />
                    {filteredHazards.map((hazard, index) => (
                      <Marker
                        key={hazard.id || index}
                        position={[hazard.latitude, hazard.longitude]}
                        icon={getHazardIcon(hazard.type)}
                        eventHandlers={{
                          click: () => handleHazardSelect(hazard)
                        }}
                      >
                        <Popup>
                          <div className="p-2">
                            <div className="flex items-center mb-2">
                              <div className={`w-3 h-3 ${hazardTypeColors[hazard.type]} rounded-full mr-2`} />
                              <span className="font-semibold">{hazardTypeLabels[hazard.type]}</span>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{hazard.description}</p>
                            <div className="flex items-center text-xs text-gray-500">
                              <Clock className="h-3 w-3 mr-1" />
                              {new Date(hazard.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="space-y-4"
              >
                {filteredHazards.map((hazard, index) => (
                  <motion.div
                    key={hazard.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -2 }}
                    className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                    onClick={() => handleHazardSelect(hazard)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className={`w-4 h-4 ${hazardTypeColors[hazard.type]} rounded-full mt-1`} />
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-1">
                            {hazardTypeLabels[hazard.type]}
                          </h3>
                          <p className="text-gray-600 text-sm mb-2">{hazard.description}</p>
                          <div className="flex items-center text-xs text-gray-500">
                            <MapPin className="h-3 w-3 mr-1" />
                            {hazard.latitude.toFixed(4)}, {hazard.longitude.toFixed(4)}
                            <Clock className="h-3 w-3 ml-4 mr-1" />
                            {new Date(hazard.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Selected Hazard Details */}
            {selectedHazard && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-lg p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Hazard Details</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className={`w-4 h-4 ${hazardTypeColors[selectedHazard.type]} rounded-full mr-3`} />
                    <span className="font-medium">{hazardTypeLabels[selectedHazard.type]}</span>
                  </div>
                  <p className="text-gray-600 text-sm">{selectedHazard.description}</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-500">
                      <MapPin className="h-4 w-4 mr-2" />
                      {selectedHazard.latitude.toFixed(4)}, {selectedHazard.longitude.toFixed(4)}
                    </div>
                    <div className="flex items-center text-gray-500">
                      <Clock className="h-4 w-4 mr-2" />
                      {new Date(selectedHazard.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {hazards.slice(0, 5).map((hazard, index) => (
                  <motion.div
                    key={hazard.id || index}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer"
                    onClick={() => handleHazardSelect(hazard)}
                  >
                    <div className={`w-3 h-3 ${hazardTypeColors[hazard.type]} rounded-full`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {hazardTypeLabels[hazard.type]}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(hazard.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
