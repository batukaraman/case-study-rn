import { Task } from '@/db/schema';
import { Image, Pressable, Text, View } from 'react-native';
import React from 'react';
import { useTasks } from '@/contexts/TasksContext';

const TaskCard: React.FC<Task> = (task) => {
  const { openView } = useTasks();

  return (
    <Pressable
      className="flex-row items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 px-4 shadow-sm"
      onPress={() => openView(task)}>
      {task.image ? (
        <Image source={{ uri: task.image }} className="h-12 w-12 rounded-md" />
      ) : (
        <View className="h-12 w-12 rounded-md bg-gray-300" />
      )}
      <View className="flex-1">
        <Text className="text-lg font-medium text-gray-900" numberOfLines={1} ellipsizeMode="tail">
          {task.name}
        </Text>
        <Text className="text-sm font-medium text-gray-500">{task.description}</Text>
      </View>
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor:
            task.priority === 'low' ? 'green' : task.priority === 'medium' ? 'yellow' : 'red',
        }}
      />
    </Pressable>
  );
};

export default TaskCard;
