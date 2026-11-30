import { Rate } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Rate
      aria-label="自定义数字评分"
      character={({ index }) => index + 1}
      count={5}
      defaultValue={3}
    />
  );
}
