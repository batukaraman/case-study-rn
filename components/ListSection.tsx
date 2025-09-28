import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { FlatList, Text, RefreshControl, View } from 'react-native';
import { List } from '@/db/schema';
import { getListsWithCompletion } from '@/queries/lists';
import ListCard from '@/components/ListCard';

export type ListSectionRef = {
  refresh: () => Promise<void>;
};

const ListSection = forwardRef<ListSectionRef>((_, ref) => {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLists = async (showFeedback = false) => {
    if (showFeedback) setRefreshing(true);
    else setLoading(true);

    try {
      const listsWithCompletion = await getListsWithCompletion();
      setLists(listsWithCompletion);
    } catch (error) {
      console.error('Failed to fetch lists:', error);
    } finally {
      if (showFeedback) setRefreshing(false);
      else setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refresh: () => fetchLists(true),
  }));

  useEffect(() => {
    fetchLists();
  }, []);

  if (loading)
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="mt-4 text-center">Loading...</Text>
      </View>
    );
  if (lists.length === 0)
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="mt-4 text-center text-gray-500">No lists found.</Text>
      </View>
    );

  return (
    <FlatList
      data={lists}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item }) => <ListCard {...item} />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchLists(true)} />}
      contentContainerClassName="gap-4"
      showsVerticalScrollIndicator={false}
    />
  );
});

export default ListSection;
