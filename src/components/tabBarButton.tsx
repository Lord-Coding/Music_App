import { Pressable, PressableProps, StyleSheet } from 'react-native'
import type { ReactNode } from 'react'
import { useTheme } from '@/hooks/use-theme';
import { useAnimatedStyle, useSharedValue, withSpring, default as Animated } from 'react-native-reanimated';

type TabBarButtonProps = {
    onPress: NonNullable<PressableProps['onPress']>;
    onLongPress: NonNullable<PressableProps['onLongPress']>;
    isFocused: boolean;
    icon: ReactNode;
    label: ReactNode;
    showLabel: boolean;
    accessibilityLabel: string;
    testID?: string;
}

export default function TabBarButton({
    onPress,
    onLongPress,
    isFocused,
    icon,
    label,
    showLabel,
    accessibilityLabel,
    testID,
} : TabBarButtonProps) {
    const theme = useTheme();
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.get() }]
    }));

    const pressIn = () => {
        scale.set(withSpring(0.94, {damping: 12, stiffness: 280 }));
    }

    const pressOut = () => {
        scale.set(withSpring(1, { damping: 10, stiffness: 240 }))
    }
    return (
        <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={accessibilityLabel}
            testID={testID}
            onPress={onPress}
            onLongPress={onLongPress}
            onPressIn={pressIn}
            onPressOut={pressOut}
            style={styles.tabButton}
        >
            <Animated.View
                style={[
                    styles.tabContent,
                    { backgroundColor: isFocused ? theme.primary : 'transparent'},
                    animatedStyle
                ]}
            >
                {icon}
                {isFocused && showLabel && (
                    <Animated.Text
                        numberOfLines={1} style={[ styles.label, { color: theme.white }]}
                    >
                        {label}
                    </Animated.Text>
                )}
            </Animated.View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    tabButton: {
        flex: 1,
        minWidth: 0,
        borderRadius: 26,
    },
    tabContent: {
        minHeight: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent:  'center',
        gap: 4,
        paddingHorizontal: 8,
        borderRadius: 26
    },
    label: {
        flexShrink: 1,
        fontSize: 12,
        fontWeight: '600'
    }
})