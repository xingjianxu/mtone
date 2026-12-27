import React from "react";
import { act as runAct, render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Form, Input, Select, Button, Cascader, DatePicker, MtoneProvider, TreeSelect, type FormInstance } from "../packages/mtone/src";
let instance: FormInstance;
function Demo({ finish = vi.fn(), failed = vi.fn() }) {
 const [form] = Form.useForm(); instance = form;
 return <Form form={form} initialValues={{name:"",roles:[]}} onFinish={finish} onFinishFailed={failed}>
 <Form.Item name="name" label="Name" rules={[{required:true,message:"Name required"}]}><Input /></Form.Item>
 <Form.Item name="team" label="Team" rules={[{required:true,message:"Team required"}]}><Select options={[{value:"design",label:"Design"}]} /></Form.Item>
 <Form.Item name="roles" label="Roles" rules={[{type:"array",min:1,required:true,message:"Role required"}]}><Select mode="multiple" options={[{value:"read",label:"Read"}]} /></Form.Item>
 <Button type="submit">Save</Button><Button type="reset">Reset</Button>
 </Form>;
}
test("validates on submit with accessible compound control errors", async () => {
 const finish=vi.fn(),failed=vi.fn();
 render(<Demo finish={finish} failed={failed} />);
 fireEvent.click(screen.getByRole("button",{name:"Save"}));
 await waitFor(()=>expect(failed).toHaveBeenCalledOnce());
 expect(finish).not.toHaveBeenCalled();
 for(const [label,error] of [["Name","Name required"],["Team","Team required"],["Roles","Role required"]]) {
  expect(screen.getByRole(label === "Name" ? "textbox" : "combobox", {name:label})).toHaveAttribute("aria-invalid","true");
  expect(screen.getByRole(label === "Name" ? "textbox" : "combobox", {name:label})).toHaveAccessibleDescription(error);
 }
});
test("updates values, preserves callbacks, validates and resets", async () => {
 const finish=vi.fn();render(<Demo finish={finish} />);
 fireEvent.change(screen.getByRole("textbox",{name:"Name"}),{target:{value:"Alice"}});
 expect(instance.getFieldValue("name")).toBe("Alice");
 const {act}=await import("@testing-library/react");
 await act(async()=>instance.setFieldsValue({team:"design",roles:["read"]}));
 fireEvent.click(screen.getByRole("button",{name:"Save"}));
 await waitFor(()=>expect(finish).toHaveBeenCalledWith({name:"Alice",team:"design",roles:["read"]}));
 fireEvent.click(screen.getByRole("button",{name:"Reset"}));
 expect(screen.getByRole("textbox",{name:"Name"})).toHaveValue("");
 expect(instance.getFieldValue("roles")).toEqual([]);
 expect(instance.getFieldError("name")).toEqual([]);
});
test("manual error remains compatible and describedby is merged", () => {
 render(<><span id="external">Extra</span><Form.Item label="Manual" error="Server error"><Input aria-describedby="external" /></Form.Item></>);
 expect(screen.getByLabelText("Manual")).toHaveAccessibleDescription("Extra Server error");
});
test("blur validation and explicit onSubmit cancellation", async () => {
 const finish=vi.fn();render(<Form onFinish={finish} onSubmit={event=>event.preventDefault()}>
 <Form.Item name="x" label="X" validateTrigger="onBlur" rules={[{required:true,message:"Missing"}]}><Input /></Form.Item><Button type="submit">Go</Button></Form>);
 fireEvent.change(screen.getByRole("textbox",{name:"X"}),{target:{value:""}});
 expect(screen.queryByText("Missing")).not.toBeInTheDocument();
 fireEvent.blur(screen.getByRole("textbox",{name:"X"}));
 await screen.findByText("Missing");
 fireEvent.click(screen.getByRole("button",{name:"Go"}));expect(finish).not.toHaveBeenCalled();
});
test("unnamed legacy form retains native semantics", () => {
 const submit=vi.fn(event=>event.preventDefault());const {container}=render(<Form onSubmit={submit}><Form.Item label="Legacy" required><Input /></Form.Item></Form>);
 expect(container.querySelector("form")).not.toHaveAttribute("novalidate");
 fireEvent.submit(container.querySelector("form")!);expect(submit).toHaveBeenCalledOnce();
});

test("stale async submit and reset cannot call onFinish", async () => {
 const finish=vi.fn();const resolvers: (()=>void)[]=[];
 function AsyncForm() { const [form]=Form.useForm();instance=form;return <Form form={form} initialValues={{x:"old"}} onFinish={finish}>
 <Form.Item name="x" label="Async" validateTrigger={false} rules={[{validator:()=>new Promise<void>(resolve=>resolvers.push(resolve))}]}><Input /></Form.Item>
 <Button type="submit">Submit async</Button><Button type="reset">Reset async</Button></Form>; }
 render(<AsyncForm />);
 fireEvent.click(screen.getByRole("button",{name:"Submit async"}));
 await waitFor(()=>expect(resolvers.length).toBe(1));
 expect(screen.getByRole("textbox",{name:"Async"})).toHaveAttribute("aria-busy","true");
 fireEvent.change(screen.getByRole("textbox",{name:"Async"}),{target:{value:"new"}});
 const {act}=await import("@testing-library/react");await act(async()=>resolvers[0]());
 expect(finish).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole("button",{name:"Submit async"}));await waitFor(()=>expect(resolvers.length).toBe(2));
 fireEvent.click(screen.getByRole("button",{name:"Reset async"}));await act(async()=>resolvers[1]());
 expect(finish).not.toHaveBeenCalled();expect(screen.getByRole("textbox",{name:"Async"})).toHaveValue("old");
});

test("custom blur collection trigger composes value update and validation", async () => {
 function BlurForm() {const [form]=Form.useForm();instance=form;return <Form form={form}><Form.Item name="blur" label="Blur" trigger="onBlur" validateTrigger="onBlur" rules={[{min:3,message:"Too short"}]}><Input /></Form.Item></Form>;}
 render(<BlurForm />);fireEvent.blur(screen.getByRole("textbox",{name:"Blur"}),{target:{value:"ab"}});
 await screen.findByText("Too short");expect(instance.getFieldValue("blur")).toBe("ab");
});

test("collects option clicks in single and multiple Select modes", async () => {
 const user=(await import("@testing-library/user-event")).default.setup();const finish=vi.fn();render(<Demo finish={finish} />);
 await user.type(screen.getByRole("textbox",{name:"Name"}),"Alice");
 await user.click(screen.getByRole("combobox",{name:"Team"}));await user.click(await screen.findByRole("option",{name:"Design"}));
 await user.type(screen.getByRole("combobox",{name:"Roles"}),"Read");await user.click(await screen.findByRole("option",{name:"Read"}));
 expect(instance.getFieldsValue()).toEqual({name:"Alice",team:"design",roles:["read"]});
 await user.click(screen.getByRole("button",{name:"Save"}));await waitFor(()=>expect(finish).toHaveBeenCalledOnce());
});

test("named date, number, tree and path fields collect values and serialize them", async () => {
  const user = (await import("@testing-library/user-event")).default.setup();
  const submit = vi.fn();
  const numberChange = vi.fn();
  const treeChange = vi.fn();
  const pathChange = vi.fn();
  render(
    <MtoneProvider locale="en">
      <Form aria-label="Settings" onFinish={submit} validateTrigger={false}>
        <Form.Item name="date" label="Due date">
          <DatePicker panelDate="2026-02-01" />
        </Form.Item>
        <Form.Item name="total" label="Total">
          <Input.Number onValueChange={numberChange} />
        </Form.Item>
        <Form.Item name="owner" label="Owner" description="Choose one person.">
          <TreeSelect items={[{ id: 0, label: "Alice" }]} onValueChange={treeChange} />
        </Form.Item>
        <Form.Item name="region" label="Region">
          <Cascader options={[{ value: "west", label: "West" }]} onValueChange={pathChange} />
        </Form.Item>
        <Button type="submit">Apply settings</Button>
        <Button type="reset">Reset settings</Button>
      </Form>
    </MtoneProvider>,
  );
  const date = screen.getByRole("combobox", { name: "Due date" });
  expect(screen.getByLabelText("Due date")).toBe(date);
  await user.click(date);
  await user.click(screen.getByRole("gridcell", { name: "2026-02-12" }));
  expect(date).toHaveValue("2026-02-12");

  const number = screen.getByRole("textbox", { name: "Total" });
  expect(screen.getByLabelText("Total")).toBe(number);
  await user.click(screen.getByRole("button", { name: "Increase" }));
  expect(number).toHaveValue("0");

  const owner = screen.getByRole("combobox", { name: "Owner" });
  expect(owner).toHaveAccessibleDescription("Choose one person.");
  await user.click(owner);
  await user.click(screen.getByRole("treeitem", { name: "Alice" }));
  expect(owner).toHaveTextContent("Alice");

  const region = screen.getByRole("combobox", { name: "Region" });
  await user.click(region);
  await user.click(screen.getByRole("treeitem", { name: "West" }));
  expect(region).toHaveTextContent("West");

  await user.click(screen.getByRole("button", { name: "Apply settings" }));
  expect(submit).toHaveBeenCalledWith({
    date: "2026-02-12", total: 0, owner: 0, region: ["west"],
  });
  expect(numberChange).toHaveBeenCalledOnce();
  expect(treeChange).toHaveBeenCalledOnce();
  expect(pathChange).toHaveBeenCalledOnce();
  const form = screen.getByRole<HTMLFormElement>("form", { name: "Settings" });
  expect(Object.fromEntries(new FormData(form))).toEqual({
    date: "2026-02-12", total: "0", owner: "0", region: '["west"]',
  });
  await user.click(screen.getByRole("button", { name: "Reset settings" }));
  expect(date).toHaveValue("");
  expect(number).toHaveValue("");
  expect(owner).not.toHaveTextContent("Alice");
  expect(region).not.toHaveTextContent("West");
});

test("date modes preserve their cleared values and compound labels", async () => {
  const submit = vi.fn();
  const change = vi.fn();
  render(
    <MtoneProvider locale="en">
      <Form
        initialValues={{
          single: "2026-02-01",
          window: ["2026-02-01", "2026-02-12"],
          days: ["2026-02-06"],
        }}
        onFinish={submit}
        validateTrigger={false}
      >
        <Form.Item name="single" label="Deadline" description="Pick one date.">
          <DatePicker />
        </Form.Item>
        <Form.Item name="window" label="Window">
          <DatePicker mode="range" onValueChange={change} />
        </Form.Item>
        <Form.Item name="days" label="Working days">
          <DatePicker mode="multiple" onValueChange={change} />
        </Form.Item>
        <Button type="submit">Apply dates</Button>
      </Form>
    </MtoneProvider>,
  );
  expect(screen.getByRole("combobox", { name: "Deadline" })).toHaveAccessibleDescription("Pick one date.");
  expect(screen.getByRole("combobox", { name: "Window Start date" })).toHaveValue("2026-02-01");
  expect(screen.getByRole("combobox", { name: "Window End date" })).toHaveValue("2026-02-12");
  expect(screen.getByRole("button", { name: "Working days" })).toBeInTheDocument();
  for (const button of screen.getAllByRole("button", { name: "Clear date" })) fireEvent.click(button);
  fireEvent.click(screen.getByRole("button", { name: "Apply dates" }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ single: "", window: null, days: [] }));
  expect(change.mock.calls).toEqual([[null], [[]]]);
});

test("required on the child, Form.Item and rules agrees with managed validation", async () => {
  const failed = vi.fn();
  const submit = vi.fn();
  render(
    <Form aria-label="Project" onFinish={submit} onFinishFailed={failed}>
      <Form.Item name="fromChild" label="Project name"><Input required /></Form.Item>
      <Form.Item name="fromItem" label="Start day" required><DatePicker /></Form.Item>
      <Form.Item name="fromRule" label="Path" required={false} rules={[{ required: true, message: "Pick a path" }]}>
        <Cascader options={[]} />
      </Form.Item>
      <Form.Item name="waived" label="Optional" required={false}><Input required /></Form.Item>
      <Button type="submit">Save project</Button>
    </Form>,
  );
  const form = screen.getByRole("form", { name: "Project" });
  expect(form).toHaveAttribute("novalidate");
  expect(screen.getByRole("textbox", { name: "Project name" })).toBeRequired();
  expect(screen.getByRole("combobox", { name: "Start day" })).toBeRequired();
  expect(screen.getByRole("combobox", { name: "Path" })).toBeRequired();
  expect(screen.getByRole("textbox", { name: "Optional" })).not.toBeRequired();
  fireEvent.click(within(form).getByRole("button", { name: "Save project" }));
  await waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(submit).not.toHaveBeenCalled();
  expect(failed.mock.lastCall?.[0].errorFields.map(({ name }: { name: string }) => name))
    .toEqual(["fromChild", "fromItem", "fromRule"]);
  expect(screen.getByRole("combobox", { name: "Path" })).toHaveAccessibleDescription("Pick a path");
});

test("binding overrides take precedence and receive the original callback once", () => {
  const change = vi.fn();
  function Override() {
    const [form] = Form.useForm();
    instance = form;
    return (
      <Form form={form} validateTrigger={false}>
        <Form.Item name="amount" label="Override amount" trigger="onValueChange"
          getValueFromEvent={(value: number | null) => (value ?? 0) + 25}>
          <Input.Number onValueChange={change} />
        </Form.Item>
      </Form>
    );
  }
  render(<Override />);
  fireEvent.change(screen.getByRole("textbox", { name: "Override amount" }), { target: { value: "5" } });
  expect(instance.getFieldValue("amount")).toBe(30);
  expect(change).toHaveBeenCalledOnce();
  expect(change.mock.lastCall?.[0]).toBe(5);
});

test.each([50, 200])("%i-field forms only render the edited input", (count) => {
  const renders = vi.fn();
  function CountingInput(props: React.ComponentProps<typeof Input>) {
    renders(props.name);
    return <Input {...props} />;
  }
  function LargeForm() {
    const [form] = Form.useForm();
    instance = form;
    return (
      <Form form={form} validateTrigger={false}>
        {Array.from({ length: count }, (_, i) => (
          <Form.Item key={i} name={`field-${i}`} label={`Field ${i}`}>
            <CountingInput />
          </Form.Item>
        ))}
      </Form>
    );
  }
  render(<LargeForm />);
  renders.mockClear();
  fireEvent.change(screen.getByRole("textbox", { name: "Field 0" }), { target: { value: "x" } });
  expect(instance.getFieldValue("field-0")).toBe("x");
  expect(renders.mock.calls).toEqual([["field-0"]]);

  renders.mockClear();
  runAct(() => instance.setFieldsValue({ "field-1": "y", "field-5": "z" }));
  expect(renders.mock.calls).toEqual([["field-1"], ["field-5"]]);
});

test("an invalid date draft blocks submission of the previous committed date", async () => {
  const submit = vi.fn();
  const failed = vi.fn();
  render(
    <MtoneProvider locale="en">
      <Form initialValues={{ date: "2026-02-08" }} onFinish={submit} onFinishFailed={failed}>
        <Form.Item name="date" label="Date">
          <DatePicker />
        </Form.Item>
        <Button type="submit">Submit schedule</Button>
      </Form>
    </MtoneProvider>,
  );
  const date = screen.getByRole("combobox", { name: "Date" });
  fireEvent.change(date, { target: { value: "2026-02-31" } });
  fireEvent.click(screen.getByRole("button", { name: "Submit schedule" }));
  await waitFor(() => expect(failed).toHaveBeenCalledOnce());
  expect(submit).not.toHaveBeenCalled();
  expect(date).toHaveAccessibleDescription("This date is unavailable");
  fireEvent.change(date, { target: { value: "2026-02-11" } });
  await waitFor(() => expect(date).toHaveAttribute("aria-invalid", "false"));
  expect(date).not.toHaveAccessibleDescription("This date is unavailable");
  fireEvent.click(screen.getByRole("button", { name: "Submit schedule" }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ date: "2026-02-11" }));
});

test("resetFields discards a pending date draft even when its committed value is unchanged", async () => {
  const submit = vi.fn();
  function Draft() {
    const [form] = Form.useForm();
    instance = form;
    return (
      <Form form={form} initialValues={{ date: "2026-02-08" }} onFinish={submit}>
        <Form.Item name="date" label="Draft date"><DatePicker /></Form.Item>
        <Button type="submit">Submit draft</Button>
      </Form>
    );
  }
  render(<Draft />);
  const date = screen.getByRole("combobox", { name: "Draft date" });
  fireEvent.change(date, { target: { value: "2026-02-31" } });
  expect(date).toHaveValue("2026-02-31");
  runAct(() => instance.resetFields(["date"]));
  expect(date).toHaveValue("2026-02-08");
  fireEvent.click(screen.getByRole("button", { name: "Submit draft" }));
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ date: "2026-02-08" }));
});
