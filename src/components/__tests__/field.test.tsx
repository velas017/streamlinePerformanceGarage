import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SelectField } from "@/components/ui/Field";

const options = [
  { value: "alignment", label: "Alignment" },
  { value: "tuning", label: "Tuning" },
];

function form(defaultValue: string) {
  return (
    <form>
      <SelectField
        id="service"
        name="service"
        label="Service"
        options={options}
        placeholder="What do you need?"
        defaultValue={defaultValue}
      />
    </form>
  );
}

describe("SelectField", () => {
  it("keeps the submitted choice when the form resets after an error", () => {
    // First render: nothing chosen yet. The visitor picks Tuning and submits.
    const { rerender, container } = render(form(""));
    const select = () => screen.getByLabelText<HTMLSelectElement>("Service");
    expect(select()).toHaveValue("");

    // The action answers with an error and hands back what was submitted;
    // React then resets the form to its defaults, exactly like form.reset().
    rerender(form("tuning"));
    container.querySelector("form")?.reset();

    expect(select()).toHaveValue("tuning");
  });

  it("goes back to the placeholder when nothing was chosen", () => {
    const { rerender, container } = render(form(""));
    rerender(form(""));
    container.querySelector("form")?.reset();
    expect(screen.getByLabelText("Service")).toHaveValue("");
  });
});
