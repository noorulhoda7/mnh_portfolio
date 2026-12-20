"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

export type FormValue =
  string | boolean | number | FormValue[] | { [key: string]: FormValue } | null;
export type Field = {
  type?: string;
  properties?: Record<string, Field>;
  required?: string[];
  items?: Field;
  enum?: string[];
  choices?: { id: string; label: string }[];
  format?: string;
  maxLength?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
};

function fieldLabel(name: string) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/^./, (first) => first.toUpperCase());
}

function blank(field: Field): FormValue {
  if (field.enum) return field.enum[0];
  if (field.type === "boolean") return false;
  if (field.type === "array") return [];
  if (field.properties)
    return Object.fromEntries(
      (field.required ?? []).map((key) => [key, blank(field.properties![key])]),
    );
  return "";
}

function ContentField({
  field,
  value,
  name,
  required,
  change,
}: {
  field: Field;
  value: FormValue | undefined;
  name: string;
  required?: boolean;
  change: (value: FormValue | undefined) => void;
}): ReactNode {
  const label = fieldLabel(name);
  const labelId = useId();
  if (field.properties) {
    const object =
      value && typeof value === "object" && !Array.isArray(value) ? value : {};
    if (value === undefined && !required)
      return (
        <button type="button" onClick={() => change(blank(field))}>
          Add {label.toLowerCase()}
        </button>
      );
    return (
      <fieldset>
        <legend>{label}</legend>
        {Object.entries(field.properties).map(([key, child]) => (
          <ContentField
            key={key}
            field={child}
            value={object[key]}
            name={key}
            required={field.required?.includes(key)}
            change={(next) => {
              const updated = { ...object };
              if (next === undefined) delete updated[key];
              else updated[key] = next;
              if (key === "certificateDocument" && next !== object[key])
                delete updated.certificateReviewed;
              change(updated);
            }}
          />
        ))}
        {!required && (
          <button type="button" onClick={() => change(undefined)}>
            Remove {label.toLowerCase()}
          </button>
        )}
      </fieldset>
    );
  }
  if (field.items) {
    const list = Array.isArray(value) ? value : [];
    const item = field.items;
    const shift = (index: number, direction: number) => {
      const next = [...list];
      [next[index], next[index + direction]] = [
        next[index + direction],
        next[index],
      ];
      change(next);
    };
    return (
      <fieldset>
        <legend>{label}</legend>
        {list.map((entry, index) => (
          <fieldset key={index}>
            <legend>Item {index + 1}</legend>
            <ContentField
              field={item}
              value={entry}
              name={item.properties ? "Details" : label}
              required
              change={(next) =>
                change(
                  list.map((existing, position) =>
                    position === index ? (next ?? blank(item)) : existing,
                  ),
                )
              }
            />
            <div className="cms-buttons">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => shift(index, -1)}
              >
                Move up
              </button>
              <button
                type="button"
                disabled={index === list.length - 1}
                onClick={() => shift(index, 1)}
              >
                Move down
              </button>
              <button
                type="button"
                onClick={() =>
                  change(list.filter((_, position) => position !== index))
                }
              >
                Remove item
              </button>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          disabled={list.length >= (field.maxItems ?? 100)}
          onClick={() => change([...list, blank(item)])}
        >
          Add item
        </button>
      </fieldset>
    );
  }
  if (field.enum || field.choices)
    return (
      <label>
        <span id={labelId}>{label}</span>
        <select
          aria-labelledby={labelId}
          value={String(value ?? "")}
          required={required}
          onChange={(event) => change(event.target.value || undefined)}
        >
          <option value="">Choose an option</option>
          {(
            field.choices ??
            field.enum?.map((id) => ({
              id,
              label: fieldLabel(id.toLowerCase()),
            }))
          )?.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  if (field.type === "boolean")
    return (
      <label className="cms-checkbox">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => change(event.target.checked)}
        />
        {label}
      </label>
    );
  if (field.type === "integer" || field.type === "number")
    return (
      <label>
        {label}
        <input
          type="number"
          min={field.minimum}
          max={field.maximum}
          required={required}
          value={value === undefined ? "" : String(value)}
          onChange={(event) =>
            change(
              event.target.value === ""
                ? undefined
                : event.target.valueAsNumber,
            )
          }
        />
      </label>
    );
  const props = {
    value: String(value ?? ""),
    required,
    maxLength: field.maxLength,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => change(event.target.value || (required ? "" : undefined)),
  };
  return (
    <label>
      {label}
      {(field.maxLength ?? 0) > 2048 ? (
        <textarea rows={4} {...props} />
      ) : (
        <input
          type={
            field.format === "date"
              ? "date"
              : field.format === "email"
                ? "email"
                : "text"
          }
          {...props}
        />
      )}
    </label>
  );
}

export function ContentEditor({
  schema,
  initial,
  action,
  title,
  verificationNotes,
}: {
  schema: Field;
  initial?: FormValue;
  action: (data: FormData) => Promise<void>;
  title: string;
  verificationNotes?: string;
}) {
  const [value, setValue] = useState<FormValue>(initial ?? blank(schema));
  const [notes, setNotes] = useState(verificationNotes);
  const [saved, setSaved] = useState(false);
  const payload = JSON.stringify(value);
  const dirty =
    !saved &&
    (payload !== JSON.stringify(initial ?? blank(schema)) ||
      notes !== verificationNotes);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <form action={action} onSubmit={() => setSaved(true)}>
      <input type="hidden" name="payload" value={payload} />
      <ContentField
        field={schema}
        value={value}
        name={title}
        required
        change={(next) => {
          setSaved(false);
          setValue(next ?? blank(schema));
        }}
      />
      {notes !== undefined && (
        <label>
          Private verification notes
          <textarea
            name="verificationNotes"
            maxLength={6000}
            rows={3}
            value={notes}
            onChange={(event) => {
              setSaved(false);
              setNotes(event.target.value);
            }}
          />
        </label>
      )}
      <button type="submit">Save draft</button>
    </form>
  );
}
