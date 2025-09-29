import { toast } from 'react-hot-toast';

// Utility function to add notifications
export const addNotification = (title, message, type = 'info') => {
  const notification = {
    id: Date.now(),
    title,
    message,
    time: 'Just now',
    read: false,
    type,
    timestamp: new Date()
  };

  // Get existing notifications from localStorage
  const existingNotifications = JSON.parse(localStorage.getItem('user-notifications') || '[]');

  // Add new notification
  const updatedNotifications = [notification, ...existingNotifications];

  // Keep only last 50 notifications
  if (updatedNotifications.length > 50) {
    updatedNotifications.splice(50);
  }

  // Save to localStorage
  localStorage.setItem('user-notifications', JSON.stringify(updatedNotifications));

  // Show toast notification
  toast.success(title);

  return notification;
};

// Get notifications from localStorage
export const getNotifications = () => {
  return JSON.parse(localStorage.getItem('user-notifications') || '[]');
};

// Mark notification as read
export const markNotificationAsRead = (id) => {
  const notifications = getNotifications();
  const updatedNotifications = notifications.map(notif =>
    notif.id === id ? { ...notif, read: true } : notif
  );
  localStorage.setItem('user-notifications', JSON.stringify(updatedNotifications));
  return updatedNotifications;
};

// Mark all notifications as read
export const markAllNotificationsAsRead = () => {
  const notifications = getNotifications();
  const updatedNotifications = notifications.map(notif => ({ ...notif, read: true }));
  localStorage.setItem('user-notifications', JSON.stringify(updatedNotifications));
  return updatedNotifications;
};

// Clear all notifications
export const clearAllNotifications = () => {
  localStorage.setItem('user-notifications', JSON.stringify([]));
  return [];
};