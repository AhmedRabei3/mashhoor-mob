import AppPreferencesProvider from "@/hooks/useAppRef";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const SafeContainer = ({ children }: { children: React.ReactNode }) => {
  return (
    <AppPreferencesProvider>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1 }}>
          {/* Your app content goes here */}
          {children}
        </SafeAreaView>
      </SafeAreaProvider>
    </AppPreferencesProvider>
  );
};

export default SafeContainer;
