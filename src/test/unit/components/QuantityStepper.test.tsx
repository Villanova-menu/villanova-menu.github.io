import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { expect, it } from "vitest";
import { QuantityStepper } from "../../../components/QuantityStepper";
import { maxQuantity } from "../../../domain/cart";

function Counter({ start }: { readonly start: number }) {
  const [quantity, setQuantity] = useState(start);
  return <QuantityStepper name="موكا" quantity={quantity} onChange={setQuantity} />;
}

it("keeps the keyboard focus as it opens and closes", async () => {
  const user = userEvent.setup();
  render(<Counter start={0} />);

  await user.tab();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("group", { name: "كمية موكا" })).toHaveTextContent("1");
  expect(screen.getByRole("button", { name: "زد موكا" })).toHaveFocus();

  await user.tab({ shift: true });
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("group")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "أضف موكا" })).toHaveFocus();
});

it("stops at the most one can order, with the focus on the way back", async () => {
  const user = userEvent.setup();
  render(<Counter start={maxQuantity - 1} />);
  await user.click(screen.getByRole("button", { name: "زد موكا" }));
  expect(screen.getByRole("button", { name: "زد موكا" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "أنقص موكا" })).toHaveFocus();
});
