import React from "react";
import { render } from "@testing-library/react";
import Root from "./root.component";

describe("Root component", () => {
  it("renders without crashing", () => {
    window.history.pushState({}, "", "/app1");
    const { container } = render(<Root name="Testapp" />);
    expect(container).toBeInTheDocument();
  });
});
