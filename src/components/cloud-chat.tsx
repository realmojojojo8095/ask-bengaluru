"use client";

import { LangToggle } from "@/components/lang-toggle";
import { OpenUIWordmark } from "@/components/openui-wordmark";
import { ShareButton } from "@/components/share-button";
import { VoiceButton } from "@/components/voice-button";
import { QuestionTracker } from "@/components/question-tracker";
import { useLang } from "@/hooks/use-lang";
import { usePersistedModel } from "@/hooks/use-persisted-model";
import { library } from "@/lib/library";
import { MODEL_OPTIONS } from "@/lib/models";
import { OPENUI_LOGO, STARTERS, WELCOME } from "@/lib/starters";
import { NK_DARK, NK_LIGHT } from "@/lib/theme";
import { ThemeProvider } from "@openuidev/intelligent-ui-library";
import {
  AgentInterface,
  fetchLLM,
  ModelSwitcher,
  useOpenuiCloudStorage,
  useThemeModePreference,
  vercelAIAdapter,
  vercelAIMessageFormat,
} from "@openuidev/react-ui";

export default function CloudChat() {
  // Follows the system theme until the footer toggle is first used, then
  // remembers the choice.
  const { setPreference, mode } = useThemeModePreference();
  const [selectedModel, setSelectedModel] = usePersistedModel();
  const [lang, setLang] = useLang();
  // The route returns the AI SDK's native UIMessage stream, so the browser
  // decodes it with the SDK's own adapter and message format.
  const llm = fetchLLM({
    url: "/api/chat",
    streamAdapter: vercelAIAdapter(),
    messageFormat: vercelAIMessageFormat,
    body: { model: selectedModel, lang },
  });

  const storage = useOpenuiCloudStorage({
    token: "/api/frontend-token",
    apiBaseUrl: "https://api.thesys.dev",
    features: { artifact: false },
  });

  const share = <ShareButton label={lang === "kn" ? "ಹಂಚಿ" : "Share"} />;
  // Rendered inside the thread header so it can send messages; it floats.
  const voice = (
    <>
      <VoiceButton lang={lang} />
      <QuestionTracker lang={lang} />
    </>
  );
  const toggle = <LangToggle lang={lang} onChange={setLang} />;

  return (
    <ThemeProvider mode={mode} lightTheme={NK_LIGHT} darkTheme={NK_DARK}>
      <AgentInterface
        // Remount on language change so the starters and welcome text switch.
        key={lang}
        storage={storage}
        llm={llm}
        componentLibrary={library}
        logoUrl={OPENUI_LOGO}
        theme={{ mode }}
        starters={STARTERS[lang]}
      >
        <AgentInterface.SidebarHeader agentName={<OpenUIWordmark mode={mode} />} />
        <AgentInterface.SidebarFooter>
          <AgentInterface.ThemeModeToggle mode={mode} onModeChange={setPreference} />
        </AgentInterface.SidebarFooter>
        <AgentInterface.MobileHeader
          agentName=""
          logo={toggle}
          actions={<>{share}{voice}</>}
        />
        <AgentInterface.ThreadHeader
          showChatTitle={false}
          start={
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ModelSwitcher
                models={MODEL_OPTIONS}
                value={selectedModel}
                onValueChange={setSelectedModel}
              />
              {toggle}
            </div>
          }
          end={<>{share}{voice}</>}
        />
        <AgentInterface.Welcome
          image={<img src="/nk-logo.svg" alt="" width={56} height={56} style={{ borderRadius: 14 }} />}
          title={WELCOME[lang].title}
          description={WELCOME[lang].description}
          starterVariant="card"
          glowAnimation
        />
      </AgentInterface>
    </ThemeProvider>
  );
}
