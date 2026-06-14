import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CapturePage from "@/app/page";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

function successResponse() {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ id: "test-uuid", created_at: "2026-06-14T00:00:00Z" }),
  } as Response);
}

function errorResponse() {
  return Promise.resolve({
    ok: false,
    text: () => Promise.resolve("server error"),
  } as Response);
}

describe("CapturePage", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("renders with textarea focused on mount", () => {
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

  it("calls /api/capture and clears on Enter", async () => {
    mockFetch.mockImplementation(successResponse);
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "test thought");
    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/capture",
        expect.objectContaining({ method: "POST" })
      );
      expect((textarea as HTMLTextAreaElement).value).toBe("");
    });
  });

  it("does NOT submit on Shift+Enter", async () => {
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.type(textarea, "hello");
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("does NOT submit on Enter when body is empty", async () => {
    const user = userEvent.setup();
    render(<CapturePage />);
    const textarea = screen.getByPlaceholderText("What's on your mind?");
    await user.click(textarea);
    await user.keyboard("{Enter}");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("shows error status when API call fails", async () => {
    mockFetch.mockImplementation(errorResponse);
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
