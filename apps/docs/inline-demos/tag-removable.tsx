import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Input, Tag } from "../../../packages/mtone/src";

export default function Demo() {
  const [tags, setTags] = useState(["设计", "文档", "研发"]);
  const [draft, setDraft] = useState("");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {tags.map((tag) => (
          <Tag
            key={tag}
            closable
            closeLabel={`移除 ${tag}`}
            onClose={() =>
              setTags((current) => current.filter((item) => item !== tag))
            }
          >
            {tag}
          </Tag>
        ))}
      </div>
      <form
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
        onSubmit={(event) => {
          event.preventDefault();
          const label = draft.trim();
          if (!label || tags.includes(label)) return;
          setTags((current) => [...current, label]);
          setDraft("");
        }}
      >
        <Input
          aria-label="新标签文字"
          placeholder="输入新标签"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button
          type="submit"
          leftSection={<Plus size={14} />}
          disabled={!draft.trim() || tags.includes(draft.trim())}
        >
          添加标签
        </Button>
      </form>
    </div>
  );
}
