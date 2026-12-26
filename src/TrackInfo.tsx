import {
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
  type GroupProps,
} from "@mantine/core";
import { MusicNoteIcon } from "@phosphor-icons/react";
import type { Track } from "./Track";

function TrackInfo({
  track: { artwork, ...track },
  ...props
}: {
  track: Track;
} & GroupProps) {
  const size = 52;
  
  return (
    <Group {...props}>
      {artwork === null ? (
        <ThemeIcon size={size} variant="default" radius={0}>
          <MusicNoteIcon weight="fill" />
        </ThemeIcon>
      ) : (
        <Image
          ref={(node: HTMLImageElement) => {
            const src = URL.createObjectURL(artwork);
            node.src = src;

            return () => {
              URL.revokeObjectURL(src);
            };
          }}
          h={size}
          w={size}
          fit="contain"
        />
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
