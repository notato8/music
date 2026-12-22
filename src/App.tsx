import { ActionIcon, Fieldset, FileButton, FileInput, Group, Menu, Modal, Stack, TextInput } from '@mantine/core'
import './App.css'
import { DotsThreeIcon, PencilIcon, PlusIcon, QueueIcon, TrashIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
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
      <FileButton onChange={payload => {
        if (payload !== null) {
          modals.openConfirmModal({
            children: <>
              <FileInput label="Artwork" />
              <TextInput label="Title" defaultValue={payload.name} />
              <TextInput label="Artist" />
            </>,
            onClose: resetRef.current(),
            labels: { cancel: "Cancel", confirm: "Confirm" }
          })
        }
      }} resetRef={resetRef}>
        {({ onClick }) => (<ActionIcon onClick={async () => {
          if (await navigator.storage.persisted() || await navigator.storage.persist()) {
            onClick();
          } else {
          modals.openConfirmModal({
            children: "Uh oh!",
          })
        }
        }}>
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
