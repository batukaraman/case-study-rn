import { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Keyboard, Text, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetTextInput, BottomSheetView } from '@gorhom/bottom-sheet';
import { createList } from '@/queries/lists';

type Props = {
  onListCreated?: () => void;
};

export type ListCreateSheetRef = {
  open: () => void;
};

const ListCreateSheet = forwardRef<ListCreateSheetRef, Props>(({ onListCreated }, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [listName, setListName] = useState('');
  const [loading, setLoading] = useState(false);

  useImperativeHandle(ref, () => ({
    open: () => bottomSheetRef.current?.present(),
  }));

  const handleAdd = async () => {
    if (!listName.trim()) return;

    setLoading(true);
    try {
      await createList(listName.trim());

      Keyboard.dismiss();
      setTimeout(() => {
        bottomSheetRef.current?.close();
      }, 100);
      setListName('');
      onListCreated?.();
    } catch (error) {
      console.error('Failed to create list:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      enablePanDownToClose
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      containerStyle={{ zIndex: 100 }}>
      <BottomSheetView className={styles.container}>
        <BottomSheetTextInput
          value={listName}
          onChangeText={setListName}
          placeholder="List name"
          className={styles.input}
          onSubmitEditing={handleAdd}
          returnKeyType="go"
        />
        <TouchableOpacity onPress={handleAdd} className={styles.btn} disabled={loading}>
          <Text className={styles.btnText}>{loading ? 'Adding...' : 'Add'}</Text>
        </TouchableOpacity>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

const styles = {
  container: 'flex-row items-center gap-4 px-4 pb-3',
  input: 'flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-800',
  btn: 'rounded-lg bg-blue-500 px-4 py-3 shadow-sm active:scale-95',
  btnText: 'text-center text-base font-semibold text-white',
};

export default ListCreateSheet;
