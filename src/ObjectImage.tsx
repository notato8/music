import { Image } from "@mantine/core";

function ObjectImage({ obj, size }: { obj: Blob; size: number }) {
  return (
    <Image
      ref={(node: HTMLImageElement) => {
        const url = URL.createObjectURL(obj);
        node.src = url;

        return () => {
          URL.revokeObjectURL(url);
        };
      }}
      h={size}
      w={size}
      fit="contain"
    />
  );
}

export default ObjectImage;
