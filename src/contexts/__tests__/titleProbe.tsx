import { screen, within } from "@testing-library/react";
import { useSharedContext } from "../SharedContext";

/** Draws each part of the page title on its own, for specs of what a provider passes to `SharedProvider`. */
export function TitleProbe() {
  const { title } = useSharedContext();
  return (
    <>
      <div data-testid="action-bar">{title.actionBar}</div>
      <div data-testid="functions">{title.functions}</div>
      <div data-testid="element-suffix">{title.elementSuffix}</div>
    </>
  );
}

/** The labels of the buttons in the row below the title, in display order. */
export const actionBarButtons = () =>
  within(screen.getByTestId("action-bar"))
    .getAllByRole("button")
    .map((button) => button.textContent);
