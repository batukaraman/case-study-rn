import { List } from '@/db/schema';
import { Link } from 'expo-router';
import { Pressable, Text } from 'react-native';

const ListCard: React.FC<List> = ({ id, name, completionPercentage }) => {
  return (
    <Link href={{ pathname: '/tasks', params: { listId: id, listName: name } }} asChild>
      <Pressable className={styles.container}>
        <Text className={styles.title} numberOfLines={1} ellipsizeMode="tail">
          {name}
        </Text>
        <Text className={styles.percentage}>{completionPercentage}%</Text>
      </Pressable>
    </Link>
  );
};

export default ListCard;

const styles = {
  container:
    'flex flex-row items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-4 shadow-sm',
  title: 'text-lg font-medium text-gray-900',
  percentage: 'text-md font-medium text-gray-500',
};
