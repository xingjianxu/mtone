import { Button, ButtonGroup, Kbd, Tooltip } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  return (
    <ButtonGroup>
      <Tooltip
        content={
          <>
            保存{" "}
            <Kbd.Group separator="+">
              <Kbd>Ctrl</Kbd>
              <Kbd>S</Kbd>
            </Kbd.Group>
          </>
        }
      >
        <Button>保存</Button>
      </Tooltip>
      <Tooltip
        content={
          <>
            打印{" "}
            <Kbd.Group separator="+">
              <Kbd>Ctrl</Kbd>
              <Kbd>P</Kbd>
            </Kbd.Group>
          </>
        }
      >
        <Button>打印</Button>
      </Tooltip>
    </ButtonGroup>
  );
}
