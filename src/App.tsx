import {
  ActionIcon,
  Affix,
  Alert,
  Button,
  Center,
  EmptyState,
  FileButton,
  FileInput,
  Group,
  Image,
  Loader,
  Menu,
  Paper,
  Slider,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
  type GroupProps,
} from "@mantine/core";
import { isNotEmpty, useForm } from "@mantine/form";
import { useLocalStorage } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import {
  DotsThreeIcon,
  ListPlusIcon,
  MusicNoteIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  TrashIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useRef, useState } from "react";
import { db, type Track } from "./db";

function Track({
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
        <ThemeIcon size={48} radius={0} variant="default">
          <MusicNoteIcon weight="fill" />
        </ThemeIcon>
      ) : (
        <Image src={URL.createObjectURL(artwork)} h="48px" w="48px" />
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

function App() {
  const audioRef = useRef<HTMLMediaElement>(null); // maybe do one ref.current check
  const [persisted, setPersisted] = useState<boolean>();
  const [warned, setWarned] = useLocalStorage<boolean>({ key: "warned" });
  const resetRef = useRef(() => undefined);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [dragging, setDragging] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0); //maybe shouldn't even exist unless the affix does
  const [paused, setPaused] = useState(true);

  const tracks = useLiveQuery(() => db.tracks.orderBy("title").toArray());

  const form = useForm<{
    artwork: File | null;
    title: string;
    artist: string;
  }>({
    mode: "uncontrolled",
    validate: {
      title: isNotEmpty(),
      artist: isNotEmpty(),
    },
  });

  useEffect(() => {
    navigator.storage.persisted().then(setPersisted);
  }, []);

  function pause() {
    if (audioRef.current) {
      audioRef.current.pause();
      setPaused(true);
    }
  }

  function unpause() {
    if (audioRef.current) {
      audioRef.current.play();
      setPaused(false);
    }
  }

  function setTrackData(track: Track | null) {
    navigator.mediaSession.metadata =
      track === null
        ? null
        : new MediaMetadata({
            title: track.title,
            artist: track.artist,
            artwork: track.artwork
              ? [{ src: URL.createObjectURL(track.artwork) }]
              : undefined,
          });

    setCurrentTrack(track);
  }

  function setTrack(track: Track | null) {
    if (audioRef.current) {
      setTrackData(track);
      audioRef.current.src =
        track === null ? "" : URL.createObjectURL(track.file);
    }
  }

  function play(track: Track, queue: Track[] = []) {
    if (audioRef.current) {
      setTrack(track);
      unpause();
      setQueue(queue);
    }
  }

  function skipForward() {
    const [next, ...rest] = queue;

    if (next) {
      play(next, rest);
    } else if (audioRef.current) {
      pause();
      audioRef.current.currentTime = 0;
    }
  }

  function skipBack() {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;

      navigator.mediaSession.setPositionState({
        duration: audioRef.current.duration,
        position: audioRef.current.currentTime,
      });
    }
  }

  useEffect(() => {
    navigator.mediaSession.setActionHandler("previoustrack", skipBack);
    navigator.mediaSession.setActionHandler("nexttrack", skipForward);
  });

  const safe = persisted || warned;

  return (
    <Stack gap="md" p="md">
      {!safe && !!tracks?.length && (
        <Alert
          variant="outline"
          color="yellow"
          icon={<WarningIcon />}
          title="Best-effort storage"
        >
          Persistent storage isn't available, so songs are at risk of automatic
          deletion.
        </Alert>
      )}
      <audio
        ref={audioRef}
        onEnded={skipForward}
        onTimeUpdate={(event) => {
          if (!dragging) {
            setCurrentTime(event.currentTarget.currentTime);
          }
        }}
        onDurationChange={(event) => {
          setDuration(event.currentTarget.duration);
        }}
      />
      <Group justify="space-between">
        <Title>Songs</Title>
        <FileButton
          accept={["flac", "m4a"].map((extension) => `.${extension}`).join(",")}
          onChange={(file) => {
            form.setValues({
              artwork: null,
              title: file!.name.replace(/\.[^\.]*$/, ""),
              artist: "",
            });

            modals.openConfirmModal({
              children: (
                <Stack gap="md">
                  <FileInput
                    clearable
                    accept="image/*"
                    label="Artwork"
                    {...form.getInputProps("artwork")}
                  />
                  <TextInput
                    label="Title"
                    withAsterisk
                    {...form.getInputProps("title")}
                  />
                  <TextInput
                    label="Artist"
                    withAsterisk
                    {...form.getInputProps("artist")}
                  />
                </Stack>
              ),
              closeOnConfirm: false,
              onConfirm: form.onSubmit((values) => {
                db.tracks.add({ ...values, file: file! });
                modals.closeAll();
              }),
              onClose: () => {
                resetRef.current();
                form.reset();
              },
              labels: { cancel: "Cancel", confirm: "Confirm" },
            });
          }}
          resetRef={resetRef}
        >
          {({ onClick }) => (
            <Button
              variant="default"
              leftSection={<PlusIcon weight="bold" />}
              onClick={async () => {
                if (safe) {
                  onClick();
                } else {
                  const granted = await navigator.storage.persist();

                  setPersisted(granted);

                  if (granted) {
                    modals.open({
                      title: "Persistent storage",
                      children: "Persistent storage is now available.",
                      onClose: onClick,
                    });
                  } else {
                    modals.openConfirmModal({
                      title: "Best-effort storage",
                      children:
                        "Persistent storage isn't available, so songs are at risk of automatic deletion.",
                      onConfirm: () => {
                        onClick();
                        setWarned(true);
                      },
                      labels: { cancel: "Cancel", confirm: "Confirm" },
                    });
                  }
                }
              }}
            >
              Add music
            </Button>
          )}
        </FileButton>
      </Group>
      {tracks === undefined ? (
        <Center>
          <Loader />
        </Center>
      ) : tracks.length === 0 ? (
        <EmptyState title="No music" description="Add music to get started." />
      ) : (
        <>
          <Button
            leftSection={<ShuffleIcon weight="bold" />}
            onClick={() => {
              if (tracks) {
                const queue = [...tracks];

                for (const i of queue.keys()) {
                  const j = i + Math.floor(Math.random() * (queue.length - i));
                  [queue[i], queue[j]] = [queue[j]!, queue[i]!];
                }

                const [next, ...rest] = queue;

                if (next) {
                  play(next, rest);
                }
              }
            }}
          >
            Shuffle
          </Button>
          <Stack>
            {tracks.map((track) => {
              return (
                <Group wrap="nowrap" align="stretch" key={track.id}>
                  <Track
                    artwork={track.artwork}
                    title={track.title}
                    artist={track.artist}
                    miw={0}
                    flex={1}
                    onClick={() => {
                      play(track);
                    }}
                  />
                  <Menu>
                    <Menu.Target>
                      <ActionIcon
                        variant="default"
                        style={{ alignSelf: "center" }}
                      >
                        <DotsThreeIcon weight="bold" />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<ListPlusIcon />}
                        onClick={() => {
                          if (currentTrack === null) {
                            setTrack(track);
                          } else {
                            setQueue([track, ...queue]);
                          }
                        }}
                      >
                        Play next
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<PencilIcon />}
                        onClick={() => {
                          form.setValues({
                            artwork: track.artwork,
                            title: track.title,
                            artist: track.artist,
                          });

                          modals.openConfirmModal({
                            children: (
                              <Stack gap="md">
                                <FileInput
                                  clearable
                                  accept="image/*"
                                  label="Artwork"
                                  {...form.getInputProps("artwork")}
                                />
                                <TextInput
                                  label="Title"
                                  withAsterisk
                                  {...form.getInputProps("title")}
                                />
                                <TextInput
                                  label="Artist"
                                  withAsterisk
                                  {...form.getInputProps("artist")}
                                />
                              </Stack>
                            ),
                            closeOnConfirm: false,
                            onConfirm: form.onSubmit((values) => {
                              db.tracks.update(track.id, values);

                              if (currentTrack?.id === track.id) {
                                setTrackData({ ...track, ...values });
                              }

                              modals.closeAll();
                            }),
                            onClose: () => {
                              resetRef.current();
                              form.reset();
                            },
                            labels: { cancel: "Cancel", confirm: "Confirm" },
                          });
                        }}
                      >
                        Edit
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<TrashIcon />}
                        color="red"
                        onClick={() => {
                          modals.openConfirmModal({
                            title: "Delete song",
                            children: (
                              <Stack gap="md">
                                <Paper withBorder p="md">
                                  <Track
                                    artwork={track.artwork}
                                    title={track.title}
                                    artist={track.artist}
                                  />
                                </Paper>
                                Once a song is deleted, it can't be recovered.
                              </Stack>
                            ),
                            labels: { cancel: "Cancel", confirm: "Delete" },
                            confirmProps: {
                              color: "red",
                            },
                            onConfirm: () => {
                              db.tracks.delete(track.id);

                              if (currentTrack?.id === track.id) {
                                setTrack(null);
                                skipForward();
                              }

                              setQueue(
                                queue.filter(
                                  (queueTrack) => queueTrack.id !== track.id,
                                ),
                              );
                            },
                          });
                        }}
                      >
                        Delete
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>
              );
            })}
          </Stack>
        </>
      )}
      {currentTrack !== null && (
        <Affix position={{ left: 0, right: 0, bottom: 0 }} p="md">
          <Paper shadow="xs" withBorder p="md">
            <Stack gap="md">
              <Track
                artwork={currentTrack.artwork}
                title={currentTrack.title}
                artist={currentTrack.artist}
              />
              <Slider
                label={null}
                value={currentTime}
                max={duration}
                onChange={(value) => {
                  setDragging(true);
                  setCurrentTime(value);
                }}
                onChangeEnd={(value) => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = value;
                  }

                  setDragging(false);
                }}
              />
              <Center>
                <ActionIcon.Group>
                  <ActionIcon size="lg" onClick={skipBack}>
                    <SkipBackIcon weight="bold" />
                  </ActionIcon>
                  <ActionIcon
                    size="lg"
                    onClick={() => {
                      if (audioRef.current) {
                        if (audioRef.current.paused) {
                          unpause();
                        } else {
                          pause();
                        }
                      }
                    }}
                  >
                    {paused ? (
                      <PlayIcon weight="bold" />
                    ) : (
                      <PauseIcon weight="bold" />
                    )}
                  </ActionIcon>
                  <ActionIcon size="lg" onClick={skipForward}>
                    <SkipForwardIcon weight="bold" />
                  </ActionIcon>
                </ActionIcon.Group>
              </Center>
            </Stack>
          </Paper>
        </Affix>
      )}
    </Stack>
  );
}

export default App;
