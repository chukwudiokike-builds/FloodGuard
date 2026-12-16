import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { ROAD_NAME_MAX, ROADS } from "@/lib/flood-data";

import { fieldInput, fieldLabel } from "./form-styles";

export const ADD_ROAD_OPTION = "+ Add New Road / My Road Is Not Listed";

/**
 * Searchable road dropdown. The last option lets the user type a road that is
 * not listed; `value` is then whatever they typed.
 */
export function RoadPicker({
  id = "area",
  label = "Area",
  value,
  onChange,
  roads = ROADS,
}: {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  roads?: readonly string[];
}) {
  const [text, setText] = useState(value);
  const [custom, setCustom] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const listId = `${id}-list`;

  // With a road already picked, show the whole list again instead of one match.
  const picked = custom || (value !== "" && text === value);
  const query = picked ? "" : text.trim().toLowerCase();
  const options = [...roads.filter((road) => road.toLowerCase().includes(query)), ADD_ROAD_OPTION];

  useEffect(() => {
    input.current?.setCustomValidity(custom || value ? "" : "Please choose a road from the list.");
  }, [custom, value]);

  useEffect(() => {
    if (open && active >= 0) {
      document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [open, active, listId]);

  const choose = (option: string) => {
    const isCustom = option === ADD_ROAD_OPTION;
    setCustom(isCustom);
    setText(option);
    setOpen(false);
    setActive(-1);
    onChange(isCustom ? "" : option);
  };

  const onType = (typed: string) => {
    setText(typed);
    setCustom(false);
    setOpen(true);
    setActive(0);
    const wanted = typed.trim().toLowerCase();
    onChange(roads.find((road) => road.toLowerCase() === wanted) ?? "");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setOpen(true);
      setActive((i) => Math.min(Math.max(i + step, 0), options.length - 1));
    } else if (e.key === "Enter" && open && active >= 0) {
      const option = options[active];
      if (option) {
        e.preventDefault();
        choose(option);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <div className="relative">
        <input
          ref={input}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          required
          value={text}
          placeholder="Choose your road or type to search"
          onChange={(e) => onType(e.target.value)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={fieldInput}
        />
        {open && (
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="absolute inset-x-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-xl border-2 border-input bg-background shadow-card"
          >
            {options.map((option, index) => (
              <li
                key={option}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={custom ? option === ADD_ROAD_OPTION : option === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
                className={`cursor-pointer px-4 py-3 text-base hover:bg-accent ${
                  index === active ? "bg-accent" : ""
                } ${
                  option === ADD_ROAD_OPTION
                    ? "border-t border-border font-bold text-primary"
                    : "text-foreground"
                }`}
              >
                {option}
              </li>
            ))}
          </ul>
        )}
      </div>

      {custom && (
        <div className="mt-4">
          <label htmlFor={`${id}-custom`} className={fieldLabel}>
            Type your road name
          </label>
          <input
            id={`${id}-custom`}
            type="text"
            required
            autoFocus
            maxLength={ROAD_NAME_MAX}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="e.g. My Street, Calabar"
            className={fieldInput}
          />
        </div>
      )}
    </div>
  );
}
