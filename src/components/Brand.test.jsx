import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Brand, { BrandMark } from "./Brand";

describe("Brand", () => {
  it("renders the wordmark", () => {
    render(<Brand />);
    expect(screen.getByText("TrustedTransit")).toBeInTheDocument();
  });

  it("renders larger text for size='lg'", () => {
    render(<Brand size="lg" />);
    expect(screen.getByText("TrustedTransit")).toHaveStyle({ fontSize: "20px" });
  });
});

describe("BrandMark", () => {
  it("renders without the wordmark text", () => {
    render(<BrandMark />);
    expect(screen.queryByText("TrustedTransit")).not.toBeInTheDocument();
  });
});
