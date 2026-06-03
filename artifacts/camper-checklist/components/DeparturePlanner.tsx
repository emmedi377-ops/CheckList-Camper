import DateTimePicker from '@react-native-community/datetimepicker';
import { AlertCircle, Car, CheckCircle2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useChecklist } from '@/context/ChecklistContext';

function formatDate(date: Date): string {
  return date.toLocaleDateString('it-IT', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return 'Partenza avvenuta!';
  const totalSec = Math.floor(ms / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) return `${days}g ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
  return `${minutes}m ${secs}s`;
}

type PickerMode = 'date' | 'time';

export default function DeparturePlanner() {
  const colors = useColors();
  const { departureDate, setDepartureDate, notificationId, uncheckedCount } = useChecklist();

  const [countdown, setCountdown] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<PickerMode>('date');
  const [tempDate, setTempDate] = useState(new Date());

  useEffect(() => {
    if (!departureDate) {
      setCountdown('');
      return;
    }
    const update = () => {
      const ms = departureDate.getTime() - Date.now();
      setCountdown(formatCountdown(ms));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [departureDate]);

  const openPicker = () => {
    setTempDate(departureDate ?? new Date());
    setPickerMode('date');
    setShowPicker(true);
  };

  const onPickerChange = (_: unknown, selected?: Date) => {
    if (Platform.OS === 'android') {
      if (pickerMode === 'date') {
        setShowPicker(false);
        if (selected) {
          setTempDate(selected);
          setTimeout(() => {
            setPickerMode('time');
            setShowPicker(true);
          }, 100);
        }
      } else {
        setShowPicker(false);
        if (selected) {
          setDepartureDate(selected);
        }
      }
    } else {
      if (selected) setTempDate(selected);
    }
  };

  const confirmIOS = () => {
    setShowPicker(false);
    setDepartureDate(tempDate);
  };

  const alarmActive = !!notificationId && uncheckedCount > 0;
  const ms = departureDate ? departureDate.getTime() - Date.now() : null;
  const isWithin24h = ms !== null && ms > 0 && ms <= 24 * 60 * 60 * 1000;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.titleRow}>
        <View style={styles.titleLeft}>
          <Car size={20} color={colors.primary} strokeWidth={1.8} />
          <Text style={[styles.title, { color: colors.foreground }]}>
            Pianificazione Partenza
          </Text>
        </View>
        {departureDate && (
          <Pressable
            onPress={() => setDepartureDate(null)}
            hitSlop={12}
            style={({ pressed }) => [styles.clearBtn, { opacity: pressed ? 0.6 : 1 }]}
          >
            <X size={16} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      {departureDate ? (
        <>
          <View style={[styles.dateBox, { backgroundColor: colors.muted }]}>
            <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>
              Data di partenza
            </Text>
            <Text style={[styles.dateValue, { color: colors.foreground }]}>
              {formatDate(departureDate)}
            </Text>
          </View>

          <View style={styles.countdownRow}>
            <View
              style={[
                styles.countdownBadge,
                {
                  backgroundColor: isWithin24h
                    ? '#FFF3E0'
                    : colors.muted,
                },
              ]}
            >
              <Text
                style={[
                  styles.countdownLabel,
                  { color: isWithin24h ? '#E67E22' : colors.mutedForeground },
                ]}
              >
                Mancano
              </Text>
              <Text
                style={[
                  styles.countdownValue,
                  { color: isWithin24h ? '#C0392B' : colors.foreground },
                ]}
              >
                {countdown}
              </Text>
            </View>

            <View
              style={[
                styles.alarmBadge,
                {
                  backgroundColor: alarmActive
                    ? '#E8F5EE'
                    : colors.muted,
                },
              ]}
            >
              {alarmActive ? (
                <CheckCircle2 size={16} color={colors.success} strokeWidth={2} />
              ) : (
                <AlertCircle size={16} color={colors.accent} strokeWidth={2} />
              )}
              <Text
                style={[
                  styles.alarmText,
                  { color: alarmActive ? colors.success : colors.accent },
                ]}
              >
                {alarmActive
                  ? 'Allarme attivo'
                  : uncheckedCount === 0
                  ? 'Lista completata'
                  : 'Nessun allarme'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={openPicker}
            style={({ pressed }) => [
              styles.changeBtn,
              {
                borderColor: colors.primary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.changeBtnText, { color: colors.primary }]}>
              Modifica data
            </Text>
          </Pressable>
        </>
      ) : (
        <Pressable
          onPress={openPicker}
          style={({ pressed }) => [
            styles.setDateBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={[styles.setDateBtnText, { color: colors.primaryForeground }]}>
            Imposta data di partenza
          </Text>
        </Pressable>
      )}

      {showPicker && Platform.OS !== 'web' && (
        <>
          <DateTimePicker
            value={tempDate}
            mode={pickerMode}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={onPickerChange}
            locale="it-IT"
          />
          {Platform.OS === 'ios' && (
            <Pressable
              onPress={confirmIOS}
              style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 15 }}>
                Conferma
              </Text>
            </Pressable>
          )}
        </>
      )}

      {Platform.OS === 'web' && (
        <Text style={[styles.webNote, { color: colors.mutedForeground }]}>
          Il selettore data è disponibile sull'app mobile.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  clearBtn: {
    padding: 4,
  },
  dateBox: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  dateLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  countdownRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  countdownBadge: {
    flex: 1,
    borderRadius: 10,
    padding: 12,
  },
  countdownLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  countdownValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  alarmBadge: {
    flex: 1,
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alarmText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    flex: 1,
  },
  changeBtn: {
    borderWidth: 1.5,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  changeBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  setDateBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  setDateBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  confirmBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  webNote: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 8,
  },
});
