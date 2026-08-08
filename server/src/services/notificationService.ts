import { Notification } from '../models/Notification';

export const createNotification = async (userId: string, title: string, message: string, type: 'achievement' | 'system' | 'learning' | 'roadmap' = 'system') => {
  try {
    await Notification.create({ userId, title, message, type });
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};
