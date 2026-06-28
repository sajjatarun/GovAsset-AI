import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { LoginPage } from "../pages/LoginPage";

test("renders login page", () => {
  render(<MemoryRouter><QueryClientProvider client={new QueryClient()}><LoginPage /></QueryClientProvider></MemoryRouter>);
  expect(screen.getByText("Public Asset Passport")).toBeInTheDocument();
});
