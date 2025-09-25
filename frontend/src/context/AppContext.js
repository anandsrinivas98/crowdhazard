import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const AppContext = createContext();

const initialState = {
  hazards: [],
  socialMediaData: [],
  loading: false,
  error: null,
  user: null,
  token: null,
  mapCenter: [0, 0],
  selectedHazard: null,
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_HAZARDS':
      return { ...state, hazards: action.payload };
    case 'ADD_HAZARD':
      return { ...state, hazards: [...state.hazards, action.payload] };
    case 'SET_SOCIAL_MEDIA_DATA':
      return { ...state, socialMediaData: action.payload };
    case 'SET_MAP_CENTER':
      return { ...state, mapCenter: action.payload };
    case 'SET_SELECTED_HAZARD':
      return { ...state, selectedHazard: action.payload };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_TOKEN':
      return { ...state, token: action.payload };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Fetch hazards on component mount
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      setAuthToken(savedToken);
      fetchMe();
    }
    fetchHazards();
    fetchSocialMediaData();
  }, []);

  const setAuthToken = (token) => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      dispatch({ type: 'SET_TOKEN', payload: token });
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      dispatch({ type: 'SET_TOKEN', payload: null });
    }
  };

  const fetchHazards = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.get('/api/hazards');
      dispatch({ type: 'SET_HAZARDS', payload: response.data });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const fetchSocialMediaData = async () => {
    try {
      const response = await axios.get('/api/social-media/analytics');
      dispatch({ type: 'SET_SOCIAL_MEDIA_DATA', payload: response.data });
    } catch (error) {
      console.error('Error fetching social media data:', error);
    }
  };

  const fetchMe = async () => {
    try {
      const res = await axios.get('/api/auth/me');
      dispatch({ type: 'SET_USER', payload: res.data });
      return res.data;
    } catch (error) {
      // token invalid
      setAuthToken(null);
    }
  };

  const login = async (email, password) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const data = new URLSearchParams();
      data.append('username', email);
      data.append('password', password);
      const res = await axios.post('/api/auth/login', data, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      const token = res.data?.access_token;
      setAuthToken(token);
      const user = await fetchMe();
      return user;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.detail || error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (name, email, password) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await axios.post('/api/auth/register', { name, email, password });
      // auto login after register
      return await login(email, password);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.response?.data?.detail || error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = () => {
    setAuthToken(null);
    dispatch({ type: 'SET_USER', payload: null });
  };

  const submitHazard = async (hazardData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const formData = new FormData();
      
      Object.keys(hazardData).forEach(key => {
        if (key === 'images' && hazardData[key]) {
          hazardData[key].forEach((image) => {
            formData.append('images', image);
          });
        } else if (key === 'location' && Array.isArray(hazardData[key])) {
          const [lat, lng] = hazardData[key];
          if (typeof lat === 'number' && typeof lng === 'number') {
            formData.append('latitude', String(lat));
            formData.append('longitude', String(lng));
          }
        } else if (hazardData[key] !== undefined && hazardData[key] !== null) {
          formData.append(key, hazardData[key]);
        }
      });

      const response = await axios.post('/api/hazards', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      dispatch({ type: 'ADD_HAZARD', payload: response.data });
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const value = {
    ...state,
    fetchHazards,
    fetchSocialMediaData,
    submitHazard,
    login,
    register,
    logout,
    fetchMe,
    dispatch,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
