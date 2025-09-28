import { useState } from 'react';
import { TouchableOpacity, Text, View, Modal, FlatList } from 'react-native';

type Option = { label: string; value: string };

export default function SelectBox({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        className="flex-row items-center gap-0.5 rounded-lg border border-gray-300 bg-white px-4 py-4">
        <Text className="text-gray-500">{label}:</Text>
        <Text>{options.find((o) => o.value === value)?.label}</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity
          className="flex-1 justify-center bg-black/30"
          onPress={() => setOpen(false)}>
          <View className="mx-8 rounded-lg bg-white">
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="border-b border-gray-200 p-3"
                  onPress={() => {
                    onChange(item.value);
                    setOpen(false);
                  }}>
                  <Text className="text-center text-base text-gray-800">{item.label}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}
