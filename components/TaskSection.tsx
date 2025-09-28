import { forwardRef, useImperativeHandle, useState } from 'react';
import { FlatList, Text, RefreshControl, View } from 'react-native';
import TaskCard from './TaskCard';
import { useTasks } from '@/contexts/TasksContext';

export type TaskSectionRef = {
  refresh: () => Promise<void>;
};

type TaskSectionProps = {
  listId: number;
};

const TaskSection = forwardRef<TaskSectionRef, TaskSectionProps>(({ listId }, ref) => {
  const { tasks, loading, refresh } = useTasks();
  const [refreshing, setRefreshing] = useState(false);

  useImperativeHandle(ref, () => ({
    refresh: async () => {
      setRefreshing(true);
      try {
        await refresh(true);
      } finally {
        setRefreshing(false);
      }
    },
  }));

  if (loading)
    return (
      <View className="flex-1 items-center justify-center">
        <Text>Loading...</Text>
      </View>
    );

  if (tasks.length === 0)
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-gray-500">No tasks found.</Text>
      </View>
    );

  return (
    <FlatList
      data={tasks}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => <TaskCard {...item} />}
      contentContainerStyle={{ paddingBottom: 24 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            try {
              await refresh(true);
            } finally {
              setRefreshing(false);
            }
          }}
        />
      }
      contentContainerClassName="gap-4"
      showsVerticalScrollIndicator={false}
    />
  );
});

export default TaskSection;
