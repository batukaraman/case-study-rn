import { useState, useRef, forwardRef, useImperativeHandle, memo } from 'react';
import { Keyboard, Text, TouchableOpacity } from 'react-native';
import { BottomSheetModal, BottomSheetTextInput, BottomSheetView } from '@gorhom/bottom-sheet';
import ImagePicker from '../ImagePicker';
import SelectBox from '../SelectBox';
import DateTimePicker from '../DateTimePicker';
import { createTask as qCreateTask } from '@/queries/tasks';
import { Task } from '@/db/schema';

type FormValues = {
  name: string;
  description: string | null;
  image: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
};

type Props = {
  listId: number;
  onTaskCreated?: (task?: Task) => void;
  createTask?: (payload: any) => Promise<Task | void>;
};

export type TaskCreateSheetRef = {
  open: () => void;
};

const TaskCreateSheet = forwardRef<TaskCreateSheetRef, Props>(
  ({ listId, onTaskCreated, createTask }, ref) => {
    const bottomSheetRef = useRef<BottomSheetModal>(null);

    const [formValues, setFormValues] = useState<FormValues>({
      name: '',
      description: null,
      image: null,
      status: 'pending',
      priority: 'medium',
      due_date: null,
    });

    const [loading, setLoading] = useState(false);

    useImperativeHandle(ref, () => ({
      open: () => bottomSheetRef.current?.present(),
    }));

    const handleAdd = async () => {
      if (!formValues.name.trim()) return;

      setLoading(true);
      try {
        const payload = {
          name: formValues.name.trim(),
          description: formValues.description ?? undefined,
          image: formValues.image ?? undefined,
          status: formValues.status,
          priority: formValues.priority,
          due_date: formValues.due_date ?? undefined,
          list_id: listId,
        };

        let created;
        if (createTask) {
          created = await createTask(payload);
        } else {
          created = await qCreateTask(payload);
        }

        Keyboard.dismiss();
        setTimeout(() => bottomSheetRef.current?.close(), 100);

        setFormValues({
          name: '',
          description: null,
          image: null,
          status: 'pending',
          priority: 'medium',
          due_date: null,
        });

        // onTaskCreated sadece callback olarak çağrılır, addTaskLocal burada tekrar çağrılmaz
        onTaskCreated?.(created as Task | undefined);
      } catch (error) {
        console.error('Failed to create task:', error);
      } finally {
        setLoading(false);
      }
    };

    const [val, setVal] = useState('');

    return (
      <BottomSheetModal
        ref={bottomSheetRef}
        index={0}
        enablePanDownToClose
        containerStyle={{ zIndex: 100 }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize">
        <BottomSheetView className="gap-4 px-4 pb-4">
          <BottomSheetTextInput
            value={formValues.name}
            onChangeText={(name) => setFormValues((prev) => ({ ...prev, name }))}
            placeholder="Task name"
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-800"
            returnKeyType="next"
            numberOfLines={1}
          />

          <BottomSheetTextInput
            value={formValues.description ?? ''}
            onChangeText={(description) =>
              setFormValues((prev) => ({ ...prev, description: description || null }))
            }
            placeholder="Description"
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-800"
            multiline
            numberOfLines={3}
            style={{ minHeight: 70, maxHeight: 120, textAlignVertical: 'top' }}
          />

          <ImagePicker
            value={formValues.image}
            onChange={(image) => setFormValues((prev) => ({ ...prev, image }))}
          />

          <SelectBox
            label="Status"
            options={[
              { label: 'Pending', value: 'pending' },
              { label: 'In Progress', value: 'in_progress' },
              { label: 'Completed', value: 'completed' },
            ]}
            value={formValues.status}
            onChange={(status) =>
              setFormValues((prev) => ({ ...prev, status: status as FormValues['status'] }))
            }
          />

          <SelectBox
            label="Priority"
            options={[
              { label: 'Low', value: 'low' },
              { label: 'Medium', value: 'medium' },
              { label: 'High', value: 'high' },
            ]}
            value={formValues.priority}
            onChange={(priority) =>
              setFormValues((prev) => ({ ...prev, priority: priority as FormValues['priority'] }))
            }
          />

          <DateTimePicker
            value={formValues.due_date}
            onChange={(due_date) => setFormValues((prev) => ({ ...prev, due_date }))}
          />

          <TouchableOpacity
            onPress={handleAdd}
            className="rounded-lg bg-blue-500 px-4 py-3 shadow-sm active:scale-95"
            disabled={loading}>
            <Text className="text-center text-base font-semibold text-white">
              {loading ? 'Adding...' : 'Add Task'}
            </Text>
          </TouchableOpacity>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default memo(TaskCreateSheet);
