import TabBar from '@/components/tabBar'
import { Tabs } from 'expo-router'

export default function TabsLayout() {
    return (
        <Tabs tabBar={(props) => <TabBar {...props} />}>
            <Tabs.Screen
                name="index"
                options={{title: "Bibliothèque", headerShown: false}}
            />
            <Tabs.Screen
                name="playlist"
                options={{title: "Playlist", headerShown: false}}
            />
            <Tabs.Screen
                name="favorites"
                options={{title: "Favoris", headerShown: false}}
            />
        </Tabs>
    )
}