import { test, expect, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MainContent } from "../main-content";

// Mock providers
vi.mock("@/lib/contexts/file-system-context", () => ({
  FileSystemProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  useFileSystem: vi.fn(),
}));

vi.mock("@/lib/contexts/chat-context", () => ({
  ChatProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  useChat: vi.fn(),
}));

// Mock child components
vi.mock("@/components/chat/ChatInterface", () => ({
  ChatInterface: () => <div data-testid="chat-interface">Chat</div>,
}));

vi.mock("@/components/preview/PreviewFrame", () => ({
  PreviewFrame: () => <div data-testid="preview-frame">Preview</div>,
}));

vi.mock("@/components/editor/FileTree", () => ({
  FileTree: () => <div data-testid="file-tree">FileTree</div>,
}));

vi.mock("@/components/editor/CodeEditor", () => ({
  CodeEditor: () => <div data-testid="code-editor">CodeEditor</div>,
}));

vi.mock("@/components/HeaderActions", () => ({
  HeaderActions: () => <div data-testid="header-actions">Actions</div>,
}));

// Mock resizable panels
vi.mock("@/components/ui/resizable", () => ({
  ResizablePanelGroup: ({ children, className }: any) => (
    <div className={className}>{children}</div>
  ),
  ResizablePanel: ({ children }: any) => <div>{children}</div>,
  ResizableHandle: () => <div />,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

test("renders Preview view by default", () => {
  render(<MainContent />);

  expect(screen.getByTestId("preview-frame")).toBeDefined();
  expect(screen.queryByTestId("file-tree")).toBeNull();
  expect(screen.queryByTestId("code-editor")).toBeNull();
});

test("switches to Code view when Code tab is clicked", () => {
  render(<MainContent />);

  // Initially in preview mode
  expect(screen.getByTestId("preview-frame")).toBeDefined();

  // Click the Code tab
  fireEvent.click(screen.getByText("Code"));

  // Now should show code view
  expect(screen.queryByTestId("preview-frame")).toBeNull();
  expect(screen.getByTestId("file-tree")).toBeDefined();
  expect(screen.getByTestId("code-editor")).toBeDefined();
});

test("switches back to Preview view when Preview tab is clicked", () => {
  render(<MainContent />);

  // Switch to code view
  fireEvent.click(screen.getByText("Code"));
  expect(screen.queryByTestId("preview-frame")).toBeNull();

  // Switch back to preview
  fireEvent.click(screen.getByText("Preview"));
  expect(screen.getByTestId("preview-frame")).toBeDefined();
  expect(screen.queryByTestId("file-tree")).toBeNull();
  expect(screen.queryByTestId("code-editor")).toBeNull();
});

test("Preview tab is active by default", () => {
  render(<MainContent />);

  const previewTab = screen.getByText("Preview").closest("[data-slot='tabs-trigger']");
  expect(previewTab?.getAttribute("data-state")).toBe("active");

  const codeTab = screen.getByText("Code").closest("[data-slot='tabs-trigger']");
  expect(codeTab?.getAttribute("data-state")).toBe("inactive");
});

test("Code tab becomes active when clicked", () => {
  render(<MainContent />);

  fireEvent.click(screen.getByText("Code"));

  const previewTab = screen.getByText("Preview").closest("[data-slot='tabs-trigger']");
  expect(previewTab?.getAttribute("data-state")).toBe("inactive");

  const codeTab = screen.getByText("Code").closest("[data-slot='tabs-trigger']");
  expect(codeTab?.getAttribute("data-state")).toBe("active");
});

test("renders chat interface in all views", () => {
  render(<MainContent />);

  expect(screen.getByTestId("chat-interface")).toBeDefined();

  fireEvent.click(screen.getByText("Code"));

  expect(screen.getByTestId("chat-interface")).toBeDefined();
});
