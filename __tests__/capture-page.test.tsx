import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CapturePage from "@/app/page";

// Mock the server action
vi.mock("@/app/actions", () => ({
  captureCard: vi.fn(),
}));

import { captureCard } from "@/app/actions";
const mockCaptureCard = captureCard as ReturnType<typeof vi.fn>;

describe("CapturePage", () => {
  beforeEach(() => {
    mockCaptureCard.mockReset();
  });

  it("renders with textarea present", () => {
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    expect(textarea).toBeInTheDocument();
  });

  it("shows hint text when textarea is empty", () => {
    render(<CapturePage />);
    expect(screen.getByText(/Enter to save · Shift\+Enter for newline/)).toBeInTheDocument();
  });

  it("shows 'Enter to save' when text is typed", async () => {
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "hello");
    expect(screen.getByText("Enter to save")).toBeInTheDocument();
  });

  it("calls captureCard and clears textarea on Enter", async () => {
    mockCaptureCard.mockResolvedValue({ id: "test-uuid", created_at: "2026-06-14T00:00:00Z" });
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "test thought");
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(mockCaptureCard).toHaveBeenCalledWith("test thought");
      expect((textarea as HTMLTextAreaElement).value).toBe("");
    });
  });

  it("does NOT submit on Shift+Enter", async () => {
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "hello");
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    expect(mockCaptureCard).not.toHaveBeenCalled();
  });

  it("does NOT submit on Enter when body is empty", async () => {
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.click(textarea);
    await user.keyboard("{Enter}");
    expect(mockCaptureCard).not.toHaveBeenCalled();
  });

  it("shows error status when captureCard throws", async () => {
    mockCaptureCard.mockRejectedValue(new Error("server error"));
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "test");
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(screen.getByText("error — try again")).toBeInTheDocument();
    });
  });
});
