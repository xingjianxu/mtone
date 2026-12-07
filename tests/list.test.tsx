import React, { createRef } from "react";
import { render, screen, createEvent, fireEvent, act } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { List, ListItem, DataList } from "../packages/mtone/src";
const items = Array.from({ length: 1000 }, (_, id) => ({
  id,
  title: `Row ${id}`,
  group: id < 500 ? "A" : "B",
}));
const renderItem = (item: (typeof items)[number]) => item.title;
const getKey = (item: (typeof items)[number]) => item.id;
it("renders a native ul with plain li children and a DOM ref", () => {
  const ref = createRef<HTMLUListElement>();
  render(<List ref={ref} aria-label="Resources"><ListItem title="Open">Title</ListItem><li>Native item</li></List>);
  expect(ref.current).toBe(screen.getByRole("list", { name: "Resources" }));
  expect(ref.current?.tagName).toBe("UL");
  expect(screen.getAllByRole("listitem").map((node) => node.tagName)).toEqual(["LI", "LI"]);
  expect(List).not.toHaveProperty("SortHandle");
});
it("supports native ordered-list and list-item numbering", () => {
  const ref = createRef<HTMLOListElement>();
  const item = createRef<HTMLLIElement>();
  render(<List as="ol" ref={ref} start={8} reversed type="A"><ListItem ref={item} value={6}>Entry</ListItem></List>);
  expect(ref.current?.tagName).toBe("OL");
  expect(ref.current?.start).toBe(8);
  expect(ref.current?.type).toBe("A");
  expect(ref.current?.reversed).toBe(true);
  expect(item.current?.value).toBe(6);
});
it("sets a scoped item gap without forwarding the prop or changing list semantics", () => {
  const { rerender } = render(
    <List as="ol" aria-label="Outer" start={3} gap={8} style={{ color: "red" }}>
      <ListItem>First</ListItem>
      <li>Second
        <List aria-label="Nested"><ListItem>Nested item</ListItem></List>
      </li>
    </List>,
  );
  const outer = screen.getByRole("list", { name: "Outer" });
  expect(outer.tagName).toBe("OL");
  expect(outer).toHaveAttribute("start", "3");
  expect(outer).not.toHaveAttribute("gap");
  expect(outer).toHaveAttribute("data-mt-list-gap");
  expect(outer.style.getPropertyValue("--_mt-native-list-gap")).toBe("8px");
  expect(outer.style.color).toBe("red");
  expect(screen.getByRole("list", { name: "Nested" })).not.toHaveAttribute("data-mt-list-gap");
  rerender(<List aria-label="Outer" gap="var(--custom-spacing)"><li>Only item</li></List>);
  const ul = screen.getByRole("list", { name: "Outer" });
  expect(ul.style.getPropertyValue("--_mt-native-list-gap")).toBe("var(--custom-spacing)");
  rerender(<List aria-label="Outer" gap={0}><li>Only item</li></List>);
  expect(ul.style.getPropertyValue("--_mt-native-list-gap")).toBe("0px");
  rerender(<List aria-label="Outer"><li>Only item</li></List>);
  expect(ul).not.toHaveAttribute("data-mt-list-gap");
  expect(ul.style.getPropertyValue("--_mt-native-list-gap")).toBe("");
});
it("renders data content as semantic list items and groups non-contiguous keys", () => {
  render(
    <DataList
      items={[items[0], items[501], items[1]]}
      getKey={getKey}
      renderItem={renderItem}
      groupBy={(x) => x.group}
      renderGroup={(key, group) => `${key}: ${group.length}`}
    />,
  );
  expect(screen.getAllByRole("listitem").map((x) => x.textContent)).toEqual([
    "Row 0",
    "Row 1",
    "Row 501",
  ]);
  expect(screen.getByText("A: 2")).toBeInTheDocument();
});
it("windows 1000 rows and scrolls by key and group", () => {
  const ref = createRef<any>();
  const { container } = render(
    <DataList
      ref={ref}
      items={items}
      getKey={getKey}
      renderItem={renderItem}
      height={120}
      virtual
      estimatedItemHeight={30}
      overscan={1}
      groupBy={(x) => x.group}
      stickyGroups
    />,
  );
  expect(screen.getAllByRole("listitem").length).toBeLessThan(12);
  act(() => ref.current.scrollTo({ key: 900 }));
  expect(screen.getByText("Row 900")).toBeInTheDocument();
  act(() => ref.current.scrollTo({ group: "B" }));
  expect(screen.getByText("Row 500")).toBeInTheDocument();
  expect(container.querySelector('[data-list-group="B"]')).toBeInTheDocument();
});
it("resets an out of range viewport after shrinking data", () => {
  const ref = createRef<any>();
  const props = {
    getKey,
    renderItem,
    height: 120,
    virtual: true,
    estimatedItemHeight: 30,
  };
  const { rerender } = render(<DataList ref={ref} items={items} {...props} />);
  act(() => ref.current.scrollTo({ key: 900 }));
  rerender(<DataList ref={ref} items={items.slice(0, 2)} {...props} />);
  expect(screen.getByText("Row 0")).toBeInTheDocument();
});
it("deduplicates end notifications and waits while loading", () => {
  const onEndReached = vi.fn();
  const { rerender } = render(
    <DataList
      items={items.slice(0, 2)}
      getKey={getKey}
      renderItem={renderItem}
      height={120}
      onEndReached={onEndReached}
      loading
    />,
  );
  expect(onEndReached).not.toHaveBeenCalled();
  rerender(
    <DataList
      items={items.slice(0, 2)}
      getKey={getKey}
      renderItem={renderItem}
      height={120}
      onEndReached={onEndReached}
    />,
  );
  expect(onEndReached).toHaveBeenCalledTimes(1);
  fireEvent.scroll(screen.getByRole("list"));
  expect(onEndReached).toHaveBeenCalledTimes(1);
});
it("shows explicit empty and loading states in data mode", () => {
  const { rerender } = render(<DataList items={[]} getKey={() => 0} renderItem={() => null} empty="Nothing here" />);
  expect(screen.getByText("Nothing here")).toBeInTheDocument();
  rerender(<DataList items={[]} getKey={() => 0} renderItem={() => null} loading loadingContent="Fetching" />);
  expect(screen.queryByText("Nothing here")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Fetching");
});

it("preserves original callback indices when grouping and stable numeric/string keys", () => {
  const rows = [
    { id: 1, group: "B" },
    { id: "1", group: "A" },
    { id: 3, group: "B" },
  ];
  render(
    <DataList
      items={rows}
      getKey={(x) => x.id}
      groupBy={(x) => x.group}
      renderItem={(x, i) => `${typeof x.id}:${x.id} index ${i}`}
    />,
  );
  expect(screen.getAllByRole("listitem").map((x) => x.textContent)).toEqual([
    "number:1 index 0",
    "number:3 index 2",
    "string:1 index 1",
  ]);
});
it("falls back to regular rendering without a virtual viewport", () => {
  render(
    <DataList
      virtual
      items={items.slice(0, 40)}
      getKey={getKey}
      renderItem={renderItem}
    />,
  );
  expect(screen.getAllByRole("listitem")).toHaveLength(40);
});
it("supports horizontal pixel scrolling and ignores unknown keys", () => {
  const ref = createRef<any>();
  render(
    <DataList
      ref={ref}
      virtual
      height={120}
      items={items}
      getKey={getKey}
      renderItem={renderItem}
      contentWidth={900}
    />,
  );
  act(() => ref.current.scrollTo({ top: 500, left: 100 }));
  expect(ref.current.element.scrollTop).toBe(500);
  expect(ref.current.element.scrollLeft).toBe(100);
  act(() => ref.current.scrollTo({ key: "missing" }));
  expect(ref.current.element.scrollTop).toBe(500);
});
it("uses measured row heights and disconnects observers", () => {
  const previous = globalThis.ResizeObserver;
  const observers: {
    callback: () => void;
    element?: Element;
    disconnect: ReturnType<typeof vi.fn>;
  }[] = [];
  globalThis.ResizeObserver = class {
    entry: {
      callback: () => void;
      element?: Element;
      disconnect: ReturnType<typeof vi.fn>;
    };
    constructor(callback: () => void) {
      this.entry = { callback, disconnect: vi.fn() };
      observers.push(this.entry);
    }
    observe(element: Element) {
      this.entry.element = element;
    }
    unobserve() {}
    disconnect() {
      this.entry.disconnect();
    }
  } as unknown as typeof ResizeObserver;
  const bounds = vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      return {
        height: this.dataset.listKey === "0" ? 80 : 30,
        width: 200,
        top: 0,
        left: 0,
        right: 200,
        bottom: 30,
        x: 0,
        y: 0,
        toJSON() {},
      } as DOMRect;
    });
  try {
    const ref = createRef<any>();
    const { unmount } = render(
      <DataList
        ref={ref}
        items={items.slice(0, 20)}
        getKey={getKey}
        renderItem={renderItem}
        virtual
        height={120}
        estimatedItemHeight={30}
      />,
    );
    act(() => ref.current.scrollTo({ key: 2 }));
    expect(ref.current.element.scrollTop).toBe(110);
    unmount();
    expect(observers.every((x) => x.disconnect.mock.calls.length > 0)).toBe(
      true,
    );
  } finally {
    bounds.mockRestore();
    globalThis.ResizeObserver = previous;
  }
});
it("reports grouped virtual positions in displayed order, not source order", () => {
  render(
    <DataList
      height={200}
      virtual
      items={[items[0], items[501], items[1]]}
      getKey={getKey}
      groupBy={(x) => x.group}
      renderItem={renderItem}
    />,
  );
  expect(
    screen.getAllByRole("listitem").map((x) => x.getAttribute("aria-posinset")),
  ).toEqual(["1", "2", "3"]);
});
it("keeps the visible scroll anchor when an overscan row above it grows", () => {
  const previous = globalThis.ResizeObserver;
  const entries: { callback: () => void; element?: Element }[] = [];
  let firstHeight = 30;
  globalThis.ResizeObserver = class {
    entry: { callback: () => void; element?: Element };
    constructor(callback: () => void) {
      this.entry = { callback };
      entries.push(this.entry);
    }
    observe(element: Element) {
      this.entry.element = element;
    }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  const bounds = vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      return {
        height: this.dataset.listKey === "0" ? firstHeight : 30,
        width: 200,
        top: 0,
        left: 0,
        right: 200,
        bottom: 30,
        x: 0,
        y: 0,
        toJSON() {},
      } as DOMRect;
    });
  try {
    const ref = createRef<any>();
    render(
      <DataList
        ref={ref}
        items={items}
        getKey={getKey}
        renderItem={renderItem}
        virtual
        height={120}
        estimatedItemHeight={30}
        overscan={3}
      />,
    );
    act(() => ref.current.scrollTo({ key: 2 }));
    expect(ref.current.element.scrollTop).toBe(60);
    firstHeight = 80;
    act(() =>
      entries
        .find((x) => (x.element as HTMLElement)?.dataset.listKey === "0")!
        .callback(),
    );
    expect(ref.current.element.scrollTop).toBe(110);
  } finally {
    bounds.mockRestore();
    globalThis.ResizeObserver = previous;
  }
});
it("preserves caller aria-busy without component loading", () => {
  render(
    <List aria-busy="true">
      <ListItem>Pending</ListItem>
    </List>,
  );
  expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
});
it('anchors a batch of measurements against the original viewport',()=>{
 const previous=globalThis.ResizeObserver; const entries:{callback:()=>void,element?:Element}[]=[];let expanded=false;
 globalThis.ResizeObserver=class {entry:{callback:()=>void,element?:Element};constructor(callback:()=>void){this.entry={callback};entries.push(this.entry);}observe(element:Element){this.entry.element=element;}unobserve(){}disconnect(){}} as unknown as typeof ResizeObserver;
 const bounds=vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement){return {height:expanded&&['0','2'].includes(this.dataset.listKey||'')?80:30,width:200,top:0,left:0,right:200,bottom:30,x:0,y:0,toJSON(){}} as DOMRect;});
 try {const ref=createRef<any>();render(<DataList ref={ref} items={items} getKey={getKey} renderItem={renderItem} virtual height={120} estimatedItemHeight={30} overscan={3}/>);
 act(()=>ref.current.scrollTo({key:2}));expanded=true;
 act(()=>{for(const key of ['0','2']) entries.find(x=>(x.element as HTMLElement)?.dataset.listKey===key)!.callback();});
 expect(ref.current.element.scrollTop).toBe(110);
 } finally {bounds.mockRestore();globalThis.ResizeObserver=previous;}
});

it("keeps DataList drag grips inert outside an enabled sorting viewport", () => {
  const onDragStart = vi.fn();
  const { container } = render(<DataList.SortHandle onDragStart={onDragStart} />);
  const handle = container.querySelector(".mt-list-sort-handle")!;
  expect(handle).toHaveAttribute("draggable", "false");
  fireEvent.dragStart(handle);
  expect(onDragStart).not.toHaveBeenCalled();
});
function startListDrag(list: HTMLElement, source: Element) {
  const transfer = { types: [], setData: vi.fn(), setDragImage: vi.fn() };
  const place = (node: Element, y: number) =>
    vi
      .spyOn(node, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(0, y, 200, 36));
  const rows = Array.from(list.children);
  rows.forEach((row, i) => place(row, i * 36));
  vi.spyOn(list, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 200, rows.length * 36),
  );
  const dispatch = (
    type: "dragStart" | "dragOver" | "drop" | "dragEnd",
    target: Element,
    y: number,
  ) => {
    const event = createEvent[type](target, { dataTransfer: transfer });
    Object.defineProperties(event, {
      clientX: { value: 10 },
      clientY: { value: y },
    });
    fireEvent(target, event);
    return event;
  };
  dispatch("dragStart", source, rows.indexOf(source.closest("li")!) * 36 + 10);
  return (target: Element, y: number) => {
    dispatch("dragOver", target, y);
    dispatch("drop", target, y);
  };
}

it("only reorders a contiguous lane of enabled grips in the same group and reports original indices", () => {
  const onReorder = vi.fn();
  const values = ["A1", "B1", "A2", "A3", "A4", "B2"];
  render(
    <DataList
      items={values}
      getKey={(value) => value}
      groupBy={(value) => value[0]}
      onReorder={onReorder}
      renderItem={(value) => (
        <>
          <DataList.SortHandle aria-disabled={value === "A3" || undefined} />
          {value}
        </>
      )}
    />,
  );
  const list = screen.getByRole("list");
  const source = screen.getByText("A1").querySelector("[draggable]")!;
  startListDrag(list, source)(list, 100);
  expect(onReorder).toHaveBeenCalledExactlyOnceWith(0, 2);

  for (const y of [120, 165, 238]) {
    startListDrag(list, source)(list, y);
  }
  expect(onReorder).toHaveBeenCalledTimes(1);
  expect(list).not.toHaveAttribute("data-list-sort-active");
});

it("cancels stale drag data when a replacement reuses DOM rows with the same keys", () => {
  const onReorder = vi.fn();
  const view = (values: string[]) => (
    <DataList
      items={values.map((value, id) => ({ value, id }))}
      getKey={(item) => item.id}
      onReorder={onReorder}
      renderItem={({ value }) => (
        <>
          <DataList.SortHandle />
          {value}
        </>
      )}
    />
  );
  const { rerender } = render(view(["Alpha", "Bravo"]));
  const list = screen.getByRole("list");
  const source = screen.getByText("Alpha").querySelector("[draggable]")!;
  const drop = startListDrag(list, source);
  rerender(view(["Bravo", "Alpha"]));
  expect(screen.getByText("Bravo").contains(source)).toBe(true);
  drop(list, 67);
  expect(onReorder).not.toHaveBeenCalled();
  expect(list).not.toHaveAttribute("data-list-sort-active");
});

it("reports source indices when only filtered records participate in DataList sorting", () => {
  const onReorder = vi.fn();
  render(<DataList items={["hidden", "Alpha", "Bravo"]} getKey={(value) => value}
    filter={(value) => value !== "hidden"} onReorder={onReorder}
    renderItem={(value) => <span><DataList.SortHandle />{value}</span>} />);
  const viewport = screen.getByRole("list");
  const handle = viewport.querySelector("[draggable=true]")!;
  startListDrag(viewport, handle)(viewport, 67);
  expect(onReorder).toHaveBeenCalledWith(1, 2);
  expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
});
