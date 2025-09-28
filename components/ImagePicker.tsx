import { Image, TouchableOpacity, View, Text, Modal, FlatList, Alert } from 'react-native';
import { useState } from 'react';
import { pickImageFromGallery, takeImageWithCamera } from '../helpers/imagePicker';

export default function ImagePicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const [open, setOpen] = useState(false);

  const handlePick = async (type: 'camera' | 'library') => {
    try {
      let result = null;

      if (type === 'library') {
        result = await pickImageFromGallery(false);
      } else {
        result = await takeImageWithCamera(false);
      }

      if (result && result.length > 0) {
        onChange(result[0].uri);
      }
    } catch (err) {
      console.error('Image picker error:', err);
      Alert.alert('Hata', 'Görsel seçilirken bir hata oluştu.');
    } finally {
      setOpen(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        className="flex-row items-center gap-3 rounded-lg border border-gray-300 bg-gray-100 p-3">
        {value ? (
          <Image source={{ uri: value }} className="h-12 w-12 rounded-md" />
        ) : (
          <View className="h-12 w-12 rounded-md bg-gray-300" />
        )}
        <Text className="text-gray-700">{value ? 'Change image' : 'Pick an image'}</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade">
        <TouchableOpacity
          className="flex-1 justify-center bg-black/30"
          activeOpacity={1}
          onPressOut={() => setOpen(false)}>
          <View className="mx-8 overflow-hidden rounded-lg bg-white">
            <FlatList
              data={[
                { label: '📷 Camera', value: 'camera' },
                { label: '🖼️ Library', value: 'library' },
              ]}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="border-b border-gray-200 p-3"
                  onPress={() => handlePick(item.value as 'camera' | 'library')}>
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
