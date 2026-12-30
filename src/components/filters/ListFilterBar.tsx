"use client";

import { Fragment, type ReactNode } from "react";
import type { ListFilterControlProps, ListFilterDefinition, ListFilters } from "../../hooks/useListFilters";
import { Button } from "../../shadcnui";
import { ListOptionsFilter } from "./ListOptionsFilter";
import { ListPeriodFilter } from "./ListPeriodFilter";

function renderFilter(definition: ListFilterDefinition, filters: ListFilters): ReactNode {
  const { name, label } = definition;
  const props: ListFilterControlProps = {
    label,
    value: filters.values[name],
    onChange: (value) => filters.setValue(name, value),
    testId: `list-filter-${name}`,
  };

  switch (definition.kind) {
    case "record":
      return definition.render(props);
    case "options":
      return <ListOptionsFilter {...props} options={definition.options} />;
    case "period":
      return <ListPeriodFilter {...props} />;
    case "toggle": {
      const on = props.value?.values.includes(definition.value) ?? false;
      return (
        <Button
          type="button"
          size="sm"
          variant={on ? "default" : "outline"}
          aria-pressed={on}
          data-testid={`${props.testId}-${definition.value}`}
          onClick={() => props.onChange(on ? undefined : { values: [definition.value] })}
        >
          {label}
        </Button>
      );
    }
    default: {
      const unhandled: never = definition;
      throw new Error(`Unknown list filter: ${JSON.stringify(unhandled)}`);
    }
  }
}

/**
 * The filters of a list, for the `filters` slot of `ContentListTable`. It adds no wrapper, so the
 * controls wrap one by one in the title bar.
 */
export function ListFilterBar({ filters }: { filters: ListFilters }): ReactNode {
  return filters.definitions.map((definition) => (
    // Toggles may share a name, so their value is part of the key.
    <Fragment key={definition.kind === "toggle" ? `${definition.name}-${definition.value}` : definition.name}>
      {renderFilter(definition, filters)}
    </Fragment>
  ));
}
