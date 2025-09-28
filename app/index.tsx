import { FlatButton } from '@/components/FlatButton';
import ListSection, { ListSectionRef } from '@/components/ListSection';
import ListCreateSheet, { ListCreateSheetRef } from '@/components/sheets/ListCreateSheet';
import { useRef } from 'react';
import { SafeAreaView } from 'react-native';

export default function Home() {
  const listSectionRef = useRef<ListSectionRef>(null);
  const createSheetRef = useRef<ListCreateSheetRef>(null);

  return (
    <>
      <SafeAreaView className="flex-1 gap-6 bg-white p-4">
        <FlatButton title="Add List" onPress={() => createSheetRef.current?.open()} />
        <ListSection ref={listSectionRef} />
      </SafeAreaView>
      <ListCreateSheet
        ref={createSheetRef}
        onListCreated={() => listSectionRef.current?.refresh()}
      />
    </>
  );
}
