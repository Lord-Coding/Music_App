import { Feather, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/use-theme";
import { StyleSheet, Text, View } from "react-native";
import { RipplePressable } from "./RipplePressable";

interface Props {
    title?: string;
    searchVisible?: boolean;
    onSearchPress?: () => void;
    onRefreshPress?: () => void;
    onSettingsPress?: () => void;
    onAddPress?: () => void;
}

export default function AppHeader({
    searchVisible = false,
    onSearchPress,
    onRefreshPress,
    onSettingsPress,
    onAddPress,
    title,
} : Props) {
    const theme = useTheme();

    return (
        <View style={styles.container}>
            <View style={styles.brandRow}>
                <View>
                    <Text style={[styles.brand, {color: theme.text}]}>{title}</Text>
                </View>
            </View>
            <View style={styles.actions}>
                {onSearchPress ? (
                    <RipplePressable
                        accessibilityRole="button"
                        accessibilityLabel={searchVisible ? "Fermer la recherche" : "Ouvrir la recherche"}
                        onPress={onSearchPress}
                        style={styles.actionButton}
                    >
                        <Feather name={searchVisible ? "x" : "search"} color={theme.text} size={22} />
                    </RipplePressable>
                ) : null}
                {onRefreshPress ? (
                    <RipplePressable
                        accessibilityRole="button"
                        accessibilityLabel="Actualiser la bibliothèque"
                        onPress={onRefreshPress}
                        style={styles.actionButton}
                    >
                        <Ionicons name="refresh-outline" color={theme.text} size={22} />
                    </RipplePressable>
                ) : null}
                {onSettingsPress ? (
                    <RipplePressable
                        accessibilityRole="button"
                        accessibilityLabel="Paramètres"
                        onPress={onSettingsPress}
                        style={styles.actionButton}
                    >
                        <Ionicons name="settings-outline" color={theme.text} size={22} />
                    </RipplePressable>
                ) : null}
                {onAddPress ? (
                    <RipplePressable
                        accessibilityRole="button"
                        accessibilityLabel="Créer une playlist"
                        onPress={onAddPress}
                        style={styles.actionButton}
                    >
                        <Ionicons name="add" color={theme.text} size={24} />
                    </RipplePressable>
                ) : null}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingTop: 8,
        paddingBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    brandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9
    },
    brand: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: 1
    },
    subtitle: {
        fontSize: 12
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },
    actionButton: {
        padding: 8,
        borderRadius: 24
    },
})