import { Search } from "lucide-react";
import {
  Input,
  Kbd,
  ShortcutsProvider,
  ShortcutScope,
  useShortcut,
} from "@bixlab/mtone";
import { useRef } from "react";
import "@bixlab/mtone/styles.css";

function SearchField() {
  const inputRef = useRef<HTMLInputElement>(null);
  useShortcut("Ctrl+K", () => inputRef.current?.focus());
  return (
    <Input
      ref={inputRef}
      aria-label="搜索文档"
      aria-keyshortcuts="Control+K"
      placeholder="搜索文档"
      prefix={<Search size={14} aria-hidden />}
      suffix={
        <Kbd.Group separator="+">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </Kbd.Group>
      }
    />
  );
}

export default function Demo() {
  return (
    <ShortcutsProvider>
      <ShortcutScope priority={1}>
        <SearchField />
      </ShortcutScope>
    </ShortcutsProvider>
  );
}
