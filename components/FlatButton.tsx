import { forwardRef } from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';

type ButtonProps = {
  title: string | React.ReactNode;
} & TouchableOpacityProps;

export const FlatButton = forwardRef<View, ButtonProps>(({ title, ...touchableProps }, ref) => {
  return (
    <TouchableOpacity
      ref={ref}
      {...touchableProps}
      className={`${styles.button} ${touchableProps.className}`}>
      <Text className={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
});

const styles = {
  button: 'items-center bg-blue-500 rounded-[28px] shadow-md p-3 absolute bottom-6 right-6 z-10',
  buttonText: 'text-white text-lg font-semibold text-center',
};
