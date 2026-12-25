import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";

import { AlertTestPanel } from "@/components/AlertTestPanel";
import { PulseText } from "@/components/PulseText";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";

export default function TestAlertScreen() {
  const contentPadding = usePulseContentPadding();
  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={contentPadding} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <PulseText weight="bold" className="mb-2 text-[24px] text-foreground">Test an alert</PulseText>
        <PulseText className="mb-6 text-[13px] text-muted-foreground">Paste a bank message to check how it is categorized and filtered.</PulseText>
        <AlertTestPanel />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}