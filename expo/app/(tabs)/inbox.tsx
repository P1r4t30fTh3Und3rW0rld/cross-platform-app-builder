import Clipboard from "expo-clipboard";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { ActionButton } from "@/components/ActionButton";
import { AlertTestPanel } from "@/components/AlertTestPanel";
import { PulseText } from "@/components/PulseText";
import { ScreenHeading } from "@/components/ScreenHeading";
import { SectionTitle } from "@/components/SectionTitle";
import { APP_GROUPS, usePulse } from "@/components/PulseProvider";
import { Toggle } from "@/components/native";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function InboxScreen() {
  const pulse = usePulse();
  const colors = useThemeColors();
  const contentPadding = usePulseContentPadding();
  const [checking, setChecking] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState("");
  const endpoint = `${pulse.baseUrl.trim().replace(/\/+$/, "")}/api/alerts/ingest` || "/api/alerts/ingest";

  const checkConnection = async () => {
    setChecking(true);
    setConnectionMessage("");
    try {
      const schema = await pulse.checkSchema();
      setConnectionMessage(`Connected · ${schema.channels.join(" + ")} · ${schema.supportedCurrencies.length} currencies`);
    } catch (error) {
      setConnectionMessage(error instanceof Error ? error.message : "Could not reach the schema endpoint.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={contentPadding} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ScreenHeading title="Inbox & noise" detail="Test forwarded alerts and manage their sources" />
        <AlertTestPanel />

        <SectionTitle title="Connection" />
        <View className="gap-4 border-y-hairline border-border py-4">
          <Toggle label="Demo mode" detail="Use realistic sample parsing without an API" value={pulse.demoMode} onChange={pulse.setDemoMode} />
          <View className="gap-2">
            <PulseText weight="medium" className="text-[13px] text-foreground">API base URL</PulseText>
            <TextInput
              accessibilityLabel="API base URL"
              value={pulse.baseUrl}
              onChangeText={(value) => { pulse.setBaseUrl(value); setConnectionMessage(""); }}
              placeholder="https://…"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              className="min-h-[48px] rounded-control border border-border bg-card px-4 text-[14px] text-foreground"
              style={{ fontFamily: "IBMPlexMono_400Regular" }}
            />
          </View>
          <View className="gap-2">
            <PulseText weight="medium" className="text-[13px] text-foreground">x-ingest-token</PulseText>
            <TextInput
              accessibilityLabel="Optional ingest token"
              value={pulse.token}
              onChangeText={pulse.setToken}
              placeholder="Optional token"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              className="min-h-[48px] rounded-control border border-border bg-card px-4 text-[14px] text-foreground"
              style={{ fontFamily: "IBMPlexMono_400Regular" }}
            />
            <PulseText className="text-[11px] text-muted-foreground">Held in memory only; it is not saved with your settings.</PulseText>
          </View>
          <View className="gap-2">
            <View className="flex-row items-start justify-between gap-2">
              <View className="flex-1">
                <PulseText face="mono" className="text-[12px] text-foreground" selectable>{endpoint}</PulseText>
                <PulseText className="mt-1 text-[11px] text-muted-foreground">POST · /api/alerts/ingest</PulseText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copy alert endpoint"
                onPress={() => void Clipboard.setStringAsync(endpoint)}
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control bg-muted active:opacity-80"
              >
                <SymbolView {...symbolProps("doc.on.doc")} size={18} tintColor={colors.foreground} />
              </Pressable>
            </View>
            <ActionButton label={checking ? "Checking…" : "Check API connection"} variant="secondary" compact disabled={checking || !pulse.baseUrl.trim()} onPress={() => void checkConnection()} />
            {connectionMessage ? <PulseText className="text-[12px] text-muted-foreground">{connectionMessage}</PulseText> : null}
            {pulse.schema ? <PulseText className="text-[11px] text-muted-foreground">Schema reports {pulse.schema.authProtected ? "token-protected" : "open"} ingest.</PulseText> : null}
          </View>
          <PulseText className="text-[12px] leading-5 text-muted-foreground">
            Alert forwarding note: Android capture needs a companion service with Notification Access. iOS does not allow an app to read other apps’ notifications or SMS; use manual paste or send alerts to your API.
          </PulseText>
        </View>

        <SectionTitle title="Watched apps" />
        <PulseText className="mb-3 text-[12px] text-muted-foreground">These choices describe which sources a companion should forward; this screen does not grant system access.</PulseText>
        {APP_GROUPS.map((group) => (
          <View key={group.title} className="mb-3">
            <PulseText weight="medium" className="mb-1 text-[13px] text-foreground">{group.title}</PulseText>
            {group.apps.map((app, index) => (
              <View key={app} className={`min-h-[52px] flex-row items-center ${index < group.apps.length - 1 ? "border-b-hairline border-border" : ""}`}>
                <PulseText className="flex-1 text-[14px] text-foreground">{app}</PulseText>
                <Toggle label={`${app} alerts`} value={pulse.watchedApps[app] ?? false} onChange={(value) => pulse.toggleWatchedApp(app, value)} />
              </View>
            ))}
          </View>
        ))}
        <View className="mt-4 flex-row items-start gap-3 rounded-control bg-muted p-4">
          <SymbolView {...symbolProps("info.circle")} size={18} tintColor={colors.primary} />
          <PulseText className="flex-1 text-[12px] leading-5 text-muted-foreground">Notification Access is separate from SMS permission. Ask for either only when a companion feature is ready to use it.</PulseText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}