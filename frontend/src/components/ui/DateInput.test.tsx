import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DateInput } from "./DateInput";

describe("DateInput", () => {
    it("displays ISO value strictly in dd/mm/yyyy format", () => {
        render(<DateInput label="જન્મ તારીખ" value="2015-08-05" onChange={vi.fn()} />);

        const input = screen.getByLabelText("જન્મ તારીખ");
        expect(input).toHaveValue("05/08/2015");
        expect(input).toHaveAttribute("placeholder", "dd/mm/yyyy");
    });

    it("masks typed digits as dd/mm/yyyy and emits ISO YYYY-MM-DD", () => {
        const handleChange = vi.fn();

        function Harness() {
            const [val, setVal] = useState("");
            return (
                <DateInput
                    label="શરૂઆતની તારીખ"
                    value={val}
                    onChange={(next) => {
                        setVal(next);
                        handleChange(next);
                    }}
                />
            );
        }

        render(<Harness />);
        const input = screen.getByLabelText("શરૂઆતની તારીખ");

        fireEvent.change(input, { target: { value: "15082012" } });
        expect(input).toHaveValue("15/08/2012");
        expect(handleChange).toHaveBeenLastCalledWith("2012-08-15");
    });

    it("normalizes pasted ISO date into dd/mm/yyyy", () => {
        const handleChange = vi.fn();
        render(<DateInput label="Date" value="" onChange={handleChange} />);

        const input = screen.getByLabelText("Date");
        fireEvent.change(input, { target: { value: "2026-04-15" } });
        expect(handleChange).toHaveBeenCalledWith("2026-04-15");
    });

    it("shows validation error on blur for invalid calendar dates", () => {
        render(
            <DateInput
                label="Date"
                value=""
                onChange={vi.fn()}
                invalidMessage="યોગ્ય તારીખ દાખલ કરો (dd/mm/yyyy)."
            />,
        );

        const input = screen.getByLabelText("Date");
        fireEvent.change(input, { target: { value: "31/02/2024" } });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();

        fireEvent.blur(input);
        expect(screen.getByRole("alert")).toHaveTextContent("યોગ્ય તારીખ દાખલ કરો (dd/mm/yyyy).");
        expect(input).toHaveAttribute("aria-invalid", "true");
    });

    it("syncs display when value changes externally", () => {
        const { rerender } = render(<DateInput label="As On" value="" onChange={vi.fn()} />);
        const input = screen.getByLabelText("As On");

        fireEvent.change(input, { target: { value: "12/0" } });
        expect(input).toHaveValue("12/0");

        rerender(<DateInput label="As On" value="2026-05-31" onChange={vi.fn()} />);
        expect(input).toHaveValue("31/05/2026");

        rerender(<DateInput label="As On" value="" onChange={vi.fn()} />);
        expect(input).toHaveValue("");
    });

    it("submits ISO value through a hidden input when name is provided", () => {
        const { container } = render(
            <form>
                <DateInput label="Result date" name="resultDate" defaultValue="2026-04-15" />
            </form>,
        );

        const visible = screen.getByLabelText("Result date");
        expect(visible).toHaveValue("15/04/2026");

        const form = container.querySelector("form")!;
        expect(new FormData(form).get("resultDate")).toBe("2026-04-15");

        fireEvent.change(visible, { target: { value: "20/05/2026" } });
        expect(visible).toHaveValue("20/05/2026");
        expect(new FormData(form).get("resultDate")).toBe("2026-05-20");
    });

    it("updates visible dd/mm/yyyy value when native date picker changes", () => {
        const handleChange = vi.fn();
        const { container } = render(
            <DateInput label="Pick date" value="" onChange={handleChange} />,
        );

        const hiddenPicker = container.querySelector('input[type="date"]')!;
        fireEvent.change(hiddenPicker, { target: { value: "2026-06-01" } });

        expect(handleChange).toHaveBeenCalledWith("2026-06-01");
    });
});
