"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/lib/store";

export function FormatSelector() {
  const {
    videoInfo,
    presets,
    selectedPresetId,
    setSelectedPresetId,
    mediaType,
    setMediaType,
    subtitleLang,
    setSubtitleLang,
  } = useAppStore();

  if (!videoInfo) return null;

  const videoPresets = presets.filter((p) => p.type === "video");
  const audioPresets = presets.filter((p) => p.type === "audio");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Download Options</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        <Tabs
          value={mediaType}
          onValueChange={(v) => {
            const type = v as "video" | "audio" | "subtitle";
            setMediaType(type);
            const next =
              type === "video"
                ? videoPresets[0]
                : type === "audio"
                  ? audioPresets[0]
                  : null;
            if (next) setSelectedPresetId(next.id);
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="video" className="flex-1">
              MP4 Video
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex-1">
              MP3 Audio
            </TabsTrigger>
            {videoInfo.subtitles.length > 0 && (
              <TabsTrigger value="subtitle" className="flex-1">
                Subtitles
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="video" className="space-y-3">
            <Label>Video quality</Label>
            <Select value={selectedPresetId} onValueChange={setSelectedPresetId}>
              <SelectTrigger>
                <SelectValue placeholder="Select quality" />
              </SelectTrigger>
              <SelectContent>
                {videoPresets.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TabsContent>

          <TabsContent value="audio" className="space-y-3">
            <Label>Audio quality</Label>
            <Select
              value={selectedPresetId}
              onValueChange={setSelectedPresetId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select audio" />
              </SelectTrigger>
              <SelectContent>
                {audioPresets.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TabsContent>

          <TabsContent value="subtitle" className="space-y-3">
            <Label>Subtitle language</Label>
            <Select value={subtitleLang} onValueChange={setSubtitleLang}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {videoInfo.subtitles.map((s) => (
                  <SelectItem key={s.lang} value={s.lang}>
                    {s.name || s.lang} ({s.ext})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
