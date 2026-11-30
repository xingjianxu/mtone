import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Alert, MtoneProvider } from "../packages/mtone/src";

afterEach(cleanup);

it("supports banner defaults, filled surface, actions and semantic slots", () => {
  render(
    <Alert
      banner
      variant="filled"
      title="Updates"
      description="New files"
      action={<button>Open</button>}
      classNames={{ icon: "custom-icon", title: "custom-title" }}
      styles={{ description: { fontWeight: 700 } }}
    />,
  );
  const root = screen.getByRole("status");
  expect(root).toHaveClass("mt-alert-warning", "mt-alert-filled");
  expect(root.querySelector(".custom-icon")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  expect(screen.getByText("Updates")).toHaveClass("custom-title");
  expect(screen.getByText("New files")).toHaveStyle({ fontWeight: 700 });
  expect(screen.getByRole("button", { name: "Open" })).toBeVisible();
});

it("allows a provider to set defaults and each alert to replace or hide the icon", () => {
  render(
    <MtoneProvider
      alert={{ icons: { info: <span data-testid="provider-icon" /> } }}
    >
      <Alert title="Provider" />
      <Alert title="Local" icon={<span data-testid="local-icon" />} />
      <Alert
        title="Hidden"
        showIcon={false}
        icon={<span data-testid="hidden-icon" />}
      />
    </MtoneProvider>,
  );
  expect(screen.getByTestId("provider-icon")).toBeInTheDocument();
  expect(screen.getByTestId("local-icon")).toBeInTheDocument();
  expect(screen.queryByTestId("hidden-icon")).toBeNull();
});

it("uses identifiable, disabled and preventable close buttons with completion after removal", async () => {
  const end = vi.fn(() => expect(screen.queryByRole("status")).toBeNull());
  const close = vi.fn();
  const { rerender } = render(
    <Alert
      title="Notice"
      closable={{
        closeIcon: "Dismiss",
        disabled: true,
        "aria-label": "Dismiss notice",
      }}
    />,
  );
  expect(screen.getByRole("button", { name: "Dismiss notice" })).toBeDisabled();
  rerender(
    <Alert
      title="Notice"
      closable={{
        closeIcon: "Dismiss",
        "aria-label": "Dismiss notice",
        onClose: (event) => event.preventDefault(),
        afterClose: end,
      }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
  expect(screen.getByRole("status")).toBeVisible();
  expect(end).not.toHaveBeenCalled();
  rerender(
    <Alert
      title="Notice"
      closable={{
        closeIcon: "Dismiss",
        "aria-label": "Dismiss notice",
        onClose: close,
        afterClose: end,
      }}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
  expect(close).toHaveBeenCalledOnce();
  await waitFor(() => expect(end).toHaveBeenCalledOnce());
  expect(screen.queryByText("Notice")).toBeNull();
});

it("catches descendant errors without exposing their details by default and supports recovery", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const onError = vi.fn();
  function Failing({ broken }: { broken: boolean }) {
    if (broken) throw new Error("private diagnostics");
    return <p>Recovered content</p>;
  }
  try {
    const { rerender } = render(
      <Alert.ErrorBoundary
        title="Preview failed"
        description="Try again later"
        onError={onError}
        resetKey={0}
      >
        <Failing broken />
      </Alert.ErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Preview failed");
    expect(screen.queryByText("private diagnostics")).toBeNull();
    expect(onError).toHaveBeenCalledTimes(1);
    rerender(
      <Alert.ErrorBoundary
        title="Preview failed"
        onError={onError}
        resetKey={1}
      >
        <Failing broken={false} />
      </Alert.ErrorBoundary>,
    );
    expect(screen.getByText("Recovered content")).toBeVisible();
  } finally {
    log.mockRestore();
  }
});
