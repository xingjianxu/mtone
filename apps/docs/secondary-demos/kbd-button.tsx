import { useState } from "react";
import { Button, Kbd } from "@bixlab/mtone";
import "@bixlab/mtone/styles.css";

export default function Demo() {
  const [confirmed, setConfirmed] = useState(false);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setConfirmed(true);
      }}
    >
      <Button
        type="submit"
        tone="accent"
        rightSection={<Kbd aria-hidden>⏎</Kbd>}
      >
        确认
      </Button>
      {confirmed && <span role="status"> 已确认</span>}
    </form>
  );
}
