import React, { createContext, useContext, useState, useEffect } from 'react';
import { userAPI, dataAPI } from '../services/api';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp moet binnen AppProvider gebruikt worden');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [woningData, setWoningData] = useState({});
  const [loading, setLoading] = useState(false);

  // Laad gebruikersgegevens
  const loadUserData = async (username) => {
    try {
      setLoading(true);
      const user = await userAPI.getUser(username);
      const data = await dataAPI.getByUser(username);
      
      // Convert array naar object met onderdeel als key
      const dataObject = {};
      data.forEach(item => {
        dataObject[item.onderdeel] = item.gegevens;
      });
      
      setCurrentUser(user);
      setWoningData(dataObject);
      
      // Sla username op in localStorage
      localStorage.setItem('currentUsername', username);
      
      return { user, data: dataObject };
    } catch (error) {
      console.error('Error loading user data:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Maak nieuwe gebruiker
  const createUser = async (userData) => {
    try {
      setLoading(true);
      console.log('🔄 Creating user via API:', userData);
      
      const result = await userAPI.createOrUpdate(userData);
      
      console.log('✅ API response:', result);
      
      // Gebruik de userData als currentUser (bevat alle velden)
      const userWithAllData = {
        ...userData,
        ...result.user
      };
      
      setCurrentUser(userWithAllData);
      setWoningData({});
      
      localStorage.setItem('currentUser', JSON.stringify(userWithAllData));
      localStorage.setItem('currentUsername', userData.username);
      
      return result;
    } catch (error) {
      console.error('❌ Error creating user in context:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sla woningdata op
  const saveData = async (onderdeel, gegevens) => {
    if (!currentUser) {
      throw new Error('Geen gebruiker ingelogd');
    }

    try {
      await dataAPI.save(currentUser.username, onderdeel, gegevens);
      
      // Update lokale state
      setWoningData(prev => ({
        ...prev,
        [onderdeel]: gegevens
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving data:', error);
      throw error;
    }
  };

  // Check of er een opgeslagen gebruiker is
  useEffect(() => {
    const savedUsername = localStorage.getItem('currentUsername');
    if (savedUsername) {
      loadUserData(savedUsername).catch(err => {
        console.log('Kon opgeslagen gebruiker niet laden:', err);
        localStorage.removeItem('currentUsername');
      });
    }
  }, []);

  // Logout
  const logout = () => {
    setCurrentUser(null);
    setWoningData({});
    localStorage.removeItem('currentUsername');
  };

  // Bereken voortgang (hoeveel stappen zijn ingevuld)
  const getProgress = () => {
    const steps = ['vloer', 'muren', 'dak', 'ramen'];
    const completed = steps.filter(step => woningData[step] && Object.keys(woningData[step]).length > 0);
    return {
      total: steps.length,
      completed: completed.length,
      percentage: Math.round((completed.length / steps.length) * 100)
    };
  };

  // Check if user is admin
  const isAdmin = () => {
    return currentUser?.username === 'admin';
  };

  const value = {
    currentUser,
    setCurrentUser,
    woningData,
    loading,
    loadUserData,
    createUser,
    saveData,
    logout,
    getProgress,
    isAdmin
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
