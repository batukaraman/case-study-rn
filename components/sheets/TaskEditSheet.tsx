import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Keyboard, Text, TouchableOpacity, View } from 'react-native';
import { BottomSheetModal, BottomSheetTextInput, BottomSheetView } from '@gorhom/bottom-sheet';
import ImagePicker from '../ImagePicker';
import SelectBox from '../SelectBox';
import DateTimePicker from '../DateTimePicker';
import { Task } from '@/db/schema';
import { updateTask as qUpdateTask } from '@/queries/tasks';

type Props = {
  onSave?: (updatedTask?: Task) => void;
  updateTask?: (id: number, updates: Partial<Task>) => Promise<Task | void>;
};

export type TaskEditSheetRef = {
  open: (task: Task) => void;
};

const TaskEditSheet = forwardRef<TaskEditSheetRef, Props>(({ onSave, updateTask }, ref) => {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [task, setTask] = useState<Task | null>(null);

  const [formValues, setFormValues] = useState({
    name: '',
    description: null as string | null,
    image: null as string | null,
    status: 'pending' as 'pending' | 'in_progress' | 'completed',
    priority: 'medium' as 'low' | 'medium' | 'high',
    due_date: null as string | null,
  });

  useImperativeHandle(ref, () => ({
    open: (t: Task) => {
      setTask(t);
      setFormValues({
        name: t.name,
        description: t.description,
        image: t.image,
        status: (t.status ?? 'pending') as 'pending' | 'in_progress' | 'completed',
        priority: (t.priority ?? 'medium') as 'low' | 'medium' | 'high',
        due_date: t.due_date,
      });
      bottomSheetRef.current?.present();
    },
  }));

  const handleSave = async () => {
    if (!task) return;
    try {
      const payload = {
        ...formValues,
        description: formValues.description ?? undefined,
        image: formValues.image ?? undefined,
        due_date: formValues.due_date ?? undefined,
      };

      let updated;
      if (updateTask) {
        updated = await updateTask(task.id, payload as Partial<Task>);
      } else {
        updated = await qUpdateTask(task.id, payload as any);
      }

      bottomSheetRef.current?.close();
      onSave?.(updated as Task | undefined);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancel = () => {
    if (task) {
      setFormValues({
        name: task.name,
        description: task.description,
        image: task.image,
        status: (task.status ?? 'pending') as 'pending' | 'in_progress' | 'completed',
        priority: (task.priority ?? 'medium') as 'low' | 'medium' | 'high',
        due_date: task.due_date,
      });
    }
    bottomSheetRef.current?.close();
    Keyboard.dismiss();
  };

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      enablePanDownToClose
      keyboardBehavior="interactive"
      containerStyle={{ zIndex: 100 }}
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize">
      <BottomSheetView className="gap-4 px-4 pb-4">
        <BottomSheetTextInput
          value={formValues.name}
          onChangeText={(v) => setFormValues((p) => ({ ...p, name: v }))}
          placeholder="Task name"
          className="rounded-lg border border-gray-300 bg-white px-4 py-3"
        />

        <BottomSheetTextInput
          value={formValues.description ?? ''}
          onChangeText={(v) => setFormValues((p) => ({ ...p, description: v || null }))}
          placeholder="Description"
          className="rounded-lg border border-gray-300 bg-white px-4 py-3"
          multiline
          numberOfLines={3}
          style={{ minHeight: 70, maxHeight: 120, textAlignVertical: 'top' }}
        />

        <ImagePicker
          value={formValues.image}
          onChange={(v) => setFormValues((p) => ({ ...p, image: v }))}
        />

        <SelectBox
          label="Status"
          options={[
            { label: 'Pending', value: 'pending' },
            { label: 'In Progress', value: 'in_progress' },
            { label: 'Completed', value: 'completed' },
          ]}
          value={formValues.status}
          onChange={(v) => setFormValues((p) => ({ ...p, status: v as typeof formValues.status }))}
        />

        <SelectBox
          label="Priority"
          options={[
            { label: 'Low', value: 'low' },
            { label: 'Medium', value: 'medium' },
            { label: 'High', value: 'high' },
          ]}
          value={formValues.priority}
          onChange={(v) =>
            setFormValues((p) => ({ ...p, priority: v as typeof formValues.priority }))
          }
        />

        <DateTimePicker
          value={formValues.due_date}
          onChange={(v) => setFormValues((p) => ({ ...p, due_date: v }))}
        />

        <View className="mt-4 flex-row gap-4">
          <TouchableOpacity className="flex-1 rounded-lg bg-gray-300 p-3" onPress={handleCancel}>
            <Text className="text-center font-semibold text-gray-700">Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-1 rounded-lg bg-blue-500 p-3" onPress={handleSave}>
            <Text className="text-center font-semibold text-white">Save</Text>
          </TouchableOpacity>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

export default TaskEditSheet;
