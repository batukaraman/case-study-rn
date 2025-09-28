import { useState } from 'react';
import { TouchableOpacity, Text, Platform } from 'react-native';
import RNDateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';

export default function DateTimePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const [show, setShow] = useState(false);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShow(false);
    }

    if (event.type === 'dismissed') {
      return;
    }

    if (selectedDate) {
      onChange(selectedDate.toISOString());
    }
  };

  return (
    <>
      <TouchableOpacity
        className="flex-row items-center gap-0.5 rounded-lg border border-gray-300 bg-white px-4 py-3"
        onPress={() => setShow(true)}>
        <Text className="text-gray-500">{value ? `Due:` : 'Pick due date'}</Text>
        {value && <Text>{formatDate(new Date(value))}</Text>}
      </TouchableOpacity>

      {show && (
        <RNDateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="spinner"
          onChange={handleChange}
        />
      )}
    </>
  );
}
