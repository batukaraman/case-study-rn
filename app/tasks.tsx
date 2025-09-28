import { FlatButton } from '@/components/FlatButton';
import TaskSection from '@/components/TaskSection';
import TasksProvider, { useTasks } from '@/contexts/TasksContext';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView, Text } from 'react-native';

function TasksScreenInner({ listId, listName }: { listId: number; listName: string }) {
  const { openCreate } = useTasks();

  return (
    <SafeAreaView className="flex-1 gap-6 bg-white p-4">
      <Text className="text-center text-2xl font-bold text-gray-600">{listName}</Text>
      <TaskSection listId={listId} />
      <FlatButton title="Add Task" onPress={() => openCreate()} />
    </SafeAreaView>
  );
}

export default function Tasks() {
  const { listId, listName } = useLocalSearchParams();
  const id = Number(listId);
  const name = String(listName);

  return (
    <TasksProvider listId={id}>
      <TasksScreenInner listId={id} listName={name} />
    </TasksProvider>
  );
}
