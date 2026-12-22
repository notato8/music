import { ActionIcon, FileButton, FileInput, Group, Menu, Stack, TextInput } from '@mantine/core'
import './App.css'
import { DotsThreeIcon, PencilIcon, PlusIcon, QueueIcon, TrashIcon } from '@phosphor-icons/react'
import { useRef } from 'react'
import { modals } from '@mantine/modals'

function Song({ title, artist }: { title: string, artist: string }) {
  return <Group>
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
        <Menu.Item leftSection={<QueueIcon />}>
          Add to queue
        </Menu.Item>
        <Menu.Item leftSection={<PencilIcon />}>
          Edit
        </Menu.Item>
        <Menu.Item color="red" leftSection={<TrashIcon />}>
          Delete
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  </Group>
}

function App() {
  const resetRef = useRef(() => undefined);

  return (
    <>
      <FileButton onChange={async payload => {
        if (!await navigator.storage.persist()) {
          modals.open({
            children: "Permission to use persistent storage was not granted."
          })
        } else if (payload === null) {
          modals.open({
            children: "There is no payload."
          })
        } else {
          modals.openConfirmModal({
            children: <>
              <FileInput label="Artwork" />
              <TextInput label="Title" defaultValue={payload.name} />
              <TextInput label="Artist" />
            </>,
            onClose: resetRef.current,
            labels: { cancel: "Cancel", confirm: "Confirm" }
          })
        }
      }} resetRef={resetRef}>
        {props => (<ActionIcon {...props}>
          <PlusIcon />
        </ActionIcon>)}
      </FileButton>
      <Stack>
        <Song title="Chemtrails" artist="Tiffi" />
        <Song title="Multiplied" artist="Luna Li" />
      </Stack>
    </>
  )
}

export default App
