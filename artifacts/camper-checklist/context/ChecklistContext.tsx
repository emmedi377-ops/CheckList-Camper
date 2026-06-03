import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

interface ChecklistContextType {
  items: ChecklistItem[];
  departureDate: Date | null;
  notificationId: string | null;
  loaded: boolean;
  addItem: (text: string) => void;
  removeItem: (id: string) => void;
  toggleItem: (id: string) => void;
  setDepartureDate: (date: Date | null) => Promise<void>;
  completionPercentage: number;
  uncheckedCount: number;
}

const ChecklistContext = createContext<ChecklistContextType | null>(null);

const ITEMS_KEY = '@camper_items';
const DEPARTURE_KEY = '@camper_departure';
const NOTIF_ID_KEY = '@camper_notif_id';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function cancelAlarm(notifId: string | null): Promise<void> {
  if (!notifId || Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notifId);
  } catch {}
}

async function scheduleAlarm(
  departureDate: Date,
  uncheckedCount: number
): Promise<string | null> {
  if (Platform.OS === 'web' || uncheckedCount === 0) return null;
  const triggerDate = new Date(departureDate.getTime() - 24 * 60 * 60 * 1000);
  if (triggerDate <= new Date()) return null;
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⛺ Partenza tra 24 ore!',
        body: `Hai ancora ${uncheckedCount} ${
          uncheckedCount === 1 ? 'oggetto' : 'oggetti'
        } da spuntare nella checklist.`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    return id;
  } catch {
    return null;
  }
}

export function ChecklistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [departureDate, setDepartureDateState] = useState<Date | null>(null);
  const [notificationId, setNotificationId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    async function init() {
      try {
        const [itemsStr, depStr, notifStr] = await Promise.all([
          AsyncStorage.getItem(ITEMS_KEY),
          AsyncStorage.getItem(DEPARTURE_KEY),
          AsyncStorage.getItem(NOTIF_ID_KEY),
        ]);
        if (itemsStr) setItems(JSON.parse(itemsStr));
        if (depStr) setDepartureDateState(new Date(depStr));
        if (notifStr) setNotificationId(notifStr);
      } catch {}
      setLoaded(true);

      if (Platform.OS !== 'web') {
        try {
          await Notifications.requestPermissionsAsync();
        } catch {}
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items)).catch(() => {});
  }, [items, loaded]);

  useEffect(() => {
    if (!loaded || isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    if (!departureDate) return;

    const uncheckedCount = items.filter((i) => !i.checked).length;

    (async () => {
      await cancelAlarm(notificationId);
      if (uncheckedCount === 0) {
        setNotificationId(null);
        await AsyncStorage.removeItem(NOTIF_ID_KEY);
      } else {
        const newId = await scheduleAlarm(departureDate, uncheckedCount);
        setNotificationId(newId);
        if (newId) await AsyncStorage.setItem(NOTIF_ID_KEY, newId);
        else await AsyncStorage.removeItem(NOTIF_ID_KEY);
      }
    })();
  }, [items]);

  const completionPercentage =
    items.length === 0
      ? 0
      : Math.round((items.filter((i) => i.checked).length / items.length) * 100);
  const uncheckedCount = items.filter((i) => !i.checked).length;

  const addItem = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const newItem: ChecklistItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: trimmed,
      checked: false,
    };
    setItems((prev) => [...prev, newItem]);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, []);

  const toggleItem = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, []);

  const setDepartureDate = useCallback(
    async (date: Date | null) => {
      await cancelAlarm(notificationId);
      setDepartureDateState(date);

      if (date) {
        await AsyncStorage.setItem(DEPARTURE_KEY, date.toISOString());
        const newId = await scheduleAlarm(date, uncheckedCount);
        setNotificationId(newId);
        if (newId) await AsyncStorage.setItem(NOTIF_ID_KEY, newId);
        else await AsyncStorage.removeItem(NOTIF_ID_KEY);
      } else {
        await AsyncStorage.removeItem(DEPARTURE_KEY);
        await AsyncStorage.removeItem(NOTIF_ID_KEY);
        setNotificationId(null);
      }
    },
    [notificationId, uncheckedCount]
  );

  return (
    <ChecklistContext.Provider
      value={{
        items,
        departureDate,
        notificationId,
        loaded,
        addItem,
        removeItem,
        toggleItem,
        setDepartureDate,
        completionPercentage,
        uncheckedCount,
      }}
    >
      {children}
    </ChecklistContext.Provider>
  );
}

export function useChecklist() {
  const ctx = useContext(ChecklistContext);
  if (!ctx) throw new Error('useChecklist must be used within ChecklistProvider');
  return ctx;
}
