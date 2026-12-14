import { icon } from '@/constants/icon';
import { useTheme } from '@/hooks/use-theme';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarButton from './tabBarButton';
import { TAB_BAR_HEIGHT } from '@/constants/theme';
import MiniPlayer from './MiniPlayer';

export default function TabBar({
    state,
    descriptors,
    emitter,
    navigateToTab,
}: BottomTabBarProps) {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const tabHeightHeight = TAB_BAR_HEIGHT + insets.bottom

    return (
        <>
            <View style={{ backgroundColor: "transparent", borderRadius: 99, paddingHorizontal: 8, paddingBottom: 8, }}>
                <MiniPlayer />
            </View>
            <View
                style={[
                    styles.tabBar,
                    {
                        backgroundColor: theme.tabBar,
                        borderWidth: 1,
                        paddingBottom: Math.max(insets.bottom, 12) + 8,
                        borderColor: theme.border,
                        shadowColor: theme.text,
                        height: tabHeightHeight
                    },
                ]}
            >
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    if (!isTabIconRoute(route.name)) {
                        throw new Error(`Missing tab icon for route "${route.name}".`);
                    }

                    const fallbackLabel = options.title ?? route.name;
                    const labelColor = isFocused ? theme.white : theme.inactive;
                    const label =
                        typeof options.tabBarLabel === 'function'
                            ? options.tabBarLabel({
                                focused: isFocused,
                                color: labelColor,
                                position: options.tabBarLabelPosition ?? 'below-icon',
                                children: fallbackLabel,
                            })
                            : options.tabBarLabel ?? fallbackLabel;

                    const onPress = () => {
                        const event = emitter.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigateToTab(route.key);
                        }
                    };

                    const onLongPress = () => {
                        emitter.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    return (
                        <TabBarButton
                            key={route.key}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            isFocused={isFocused}
                            icon={icon[route.name]({
                                color: isFocused ? theme.white : theme.inactive,
                                focused: isFocused,
                            })}
                            label={label}
                            showLabel={options.tabBarShowLabel !== false}
                            accessibilityLabel={
                                options.tabBarAccessibilityLabel ?? fallbackLabel
                            }
                            testID={options.tabBarButtonTestID}
                        />
                    );
                })}
            </View>
        </>
    );
}

function isTabIconRoute(routeName: string): routeName is keyof typeof icon {
  return Object.prototype.hasOwnProperty.call(icon, routeName);
}

const styles = StyleSheet.create({
    tabBar: {
        paddingHorizontal: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
});
