import { Group, Stack, Text, ThemeIcon, type GroupProps } from "@mantine/core";
import { MusicNoteIcon } from "@phosphor-icons/react";
import ObjectImage from "./ObjectImage";
import type { Track } from "./Track";

function TrackInfo({
  track,
  size = 52,
  ...props
}: {
  track: Track;
  size?: number;
} & GroupProps) {
  return (
    <Group {...props}>
      {track.artwork === null ? (
        <ThemeIcon size={size} variant="default" radius={0}>
          <MusicNoteIcon weight="fill" />
        </ThemeIcon>
      ) : (
        <ObjectImage obj={track.artwork} size={size} />
      )}
      <Stack flex={1} gap={0} miw={0}>
        <Text truncate="end">{track.title}</Text>
        <Text truncate="end" c="dimmed" size="sm">
          {track.artist}
        </Text>
      </Stack>
    </Group>
  );
}

export default TrackInfo;
