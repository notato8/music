import {
  ActionIcon,
  Alert,
  Button,
  FileButton,
  FileInput,
  Group,
  Loader,
  Menu,
  Stack,
  TextInput,
} from "@mantine/core";
import "./App.css";
import {
  DotsThreeIcon,
  PencilIcon,
  PlusIcon,
  QueueIcon,
  TrashIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { modals } from "@mantine/modals";
import { useLocalStorage } from "@mantine/hooks";
import { db } from "./db";
import { isNotEmpty, useForm } from "@mantine/form";
import { useLiveQuery } from "dexie-react-hooks";

function Song({ title, artist }: { title: string; artist: string }) {
  return (
    <Group>
      <Stack>
        <span>{title}</span>
        <span>{artist}</span>
      </Stack>
      <Menu>
        <Menu.Target>
          <ActionIcon>
            <DotsThreeIcon />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<QueueIcon />}>Add to queue</Menu.Item>
          <Menu.Item leftSection={<PencilIcon />}>Edit</Menu.Item>
          <Menu.Item color="red" leftSection={<TrashIcon />}>
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}

function App() {
  const [persisted, setPersisted] = useState<boolean>();
  const [warned, setWarned] = useLocalStorage<boolean>({ key: "warned" });
  const resetRef = useRef(() => undefined);

  const tracks = useLiveQuery(() => db.tracks.toArray())

  const form = useForm<{
    artwork: File | null;
    title: string;
    artist: string;
  }>({
    mode: "uncontrolled",
    validate: {
      title: isNotEmpty("This field is required."),
      artist: isNotEmpty("This field is required.")
    }
  })

  useEffect(() => {
    navigator.storage.persisted().then(setPersisted);
  }, []);

  const safe = persisted || warned;

  return (
    <>
      {!safe && (
        <Alert
          variant="outline"
          color="yellow"
          icon={<WarningIcon />}
          title="Best-effort storage"
        >
          Permission to use persistent storage is not granted. Added songs are
          at risk of deletion.
        </Alert>
      )}
      <FileButton
        onChange={async (file) => {
          if (file === null) {
            modals.open({
              children: "There is no payload.",
            });
          } else {
            modals.openConfirmModal({
              children: (
                <>
                  <FileInput label="Artwork" {...form.getInputProps("artwork")}/>
                  <TextInput label="Title" withAsterisk {...form.getInputProps("title")} />
                  <TextInput label="Artist" withAsterisk {...form.getInputProps("artist")} />
                </>
              ),
              closeOnConfirm: false,
              onConfirm: form.onSubmit((values) => {
                db.tracks.add({ ...values, file });
                modals.closeAll();
              }),
              onClose: () => {
                resetRef.current();
                form.reset();
              },
              labels: { cancel: "Cancel", confirm: "Confirm" }
            });
          }
        }}
        resetRef={resetRef}
      >
        {({ onClick }) => (
          <ActionIcon
            onClick={async () => {
              if (safe) {
                onClick();
              } else {
                setPersisted(await navigator.storage.persist());

                if (persisted) {
                  modals.open({
                    children:
                      "Permission to use persistent storage was granted.",
                    onClose: onClick,
                  });
                } else {
                  modals.openConfirmModal({
                    children:
                      "Permission to use persistent storage was not granted. Added songs are at risk of deletion.",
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
            <PlusIcon />
          </ActionIcon>
        )}
      </FileButton>
      <Stack>
        {tracks === undefined ? <Loader /> : tracks.map(track => {
          return <Song title={track.title} artist={track.artist} />
        })}
      </Stack>
    </>
  );
}

export default App;
