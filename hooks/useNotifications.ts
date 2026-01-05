import { useNotifications as useNotificationsContext } from '../context/NotificationContext';

/**
 * Custom hook for accessing notification functionality
 * Re-exports the context hook for convenience
 */
export const useNotifications = useNotificationsContext;

export default useNotifications;
