import Image from "next/image";

export function FlowboardMark({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/flowboard-mark.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0"
    />
  );
}
