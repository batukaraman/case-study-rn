import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { Task } from '@/db/schema';
import { TaskEditSheetRef } from './TaskEditSheet';

type Props = {
  onRemove?: (task: Task) => void;
  taskEditSheetRef: React.RefObject<TaskEditSheetRef>;
};

export type TaskViewSheetRef = {
  open: (task: Task) => void;
};

const TaskViewSheet = forwardRef<TaskViewSheetRef, Props>(({ onRemove, taskEditSheetRef }, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [task, setTask] = useState<Task | null>(null);

  useImperativeHandle(ref, () => ({
    open: (selectedTask: Task) => {
      setTask(selectedTask);
      bottomSheetRef.current?.present();
    },
  }));

  const handleRemove = () => {
    if (!task) return;
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await onRemove?.(task);
            bottomSheetRef.current?.close();
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <>
      <BottomSheetModal
        ref={bottomSheetRef}
        index={0}
        enablePanDownToClose
        keyboardBehavior="interactive"
        containerStyle={{ zIndex: 100 }}
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize">
        <BottomSheetView className="gap-4 px-4 pb-4">
          {task?.image ? (
            <Image source={{ uri: task.image }} className="h-12 w-12 rounded-md bg-gray-300" />
          ) : (
            <View className="h-12 w-12 rounded-md bg-gray-300" />
          )}

          <Text className="text-lg font-semibold">{task?.name}</Text>
          {task?.description && <Text className="text-gray-600">{task?.description}</Text>}
          {task?.due_date && <Text className="text-gray-500">Due: {task?.due_date}</Text>}

          <View className="mt-4 flex-row gap-4">
            <TouchableOpacity className="flex-1 rounded-lg p-3" onPress={handleRemove}>
              <Text className="text-center font-semibold text-red-500">Remove</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 rounded-lg bg-blue-500 p-3"
              onPress={() => {
                bottomSheetRef.current?.dismiss();
                if (task) taskEditSheetRef.current?.open(task);
              }}>
              <Text className="text-center font-semibold text-white">Edit</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    </>
  );
});

export default TaskViewSheet;
