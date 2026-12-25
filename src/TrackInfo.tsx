import {
  Group,
  Image,
  Stack,
  Text,
  ThemeIcon,
  type GroupProps,
} from "@mantine/core";
import { MusicNoteIcon } from "@phosphor-icons/react";

function TrackInfo({
  artwork,
  title,
  artist,
  ...props
}: {
  artwork: File | null;
  title: string;
  artist: string;
} & GroupProps) {
  return (
    <Group {...props}>
      {artwork === null ? (
        <ThemeIcon size={52} variant="default" radius={0}>
          <MusicNoteIcon weight="fill" />
        </ThemeIcon>
      ) : (
        <Image src={URL.createObjectURL(artwork)} h="52px" w="52px" />
      )}
      <Stack flex={1} gap={0} miw={0}>
        <Text truncate="end">{title}</Text>
        <Text truncate="end" c="dimmed" size="sm">
          {artist}
        </Text>
      </Stack>
    </Group>
  );
}

export default TrackInfo;
