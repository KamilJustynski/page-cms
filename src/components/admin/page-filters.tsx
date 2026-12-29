"use client";

import { useState } from "react";
import Form from "next/form";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { PageFilters as Filters } from "@/lib/validation/page";
import { statusOptions } from "./page-status";

export function PageFilters({
  siteId,
  query,
  status,
}: Filters & { siteId: string }) {
  const pagesPath = `/admin/sites/${siteId}/pages`;
  const applied = { query, status: status ?? "" };
  const [previous, setPrevious] = useState(applied);
  const [values, setValues] = useState<{ query: string; status: string }>(
    applied,
  );

  // „Wyczyść" i „Wstecz" zmieniają adres bez przeładowania strony,
  // więc pola trzeba dopasować do nowych filtrów.
  if (previous.query !== applied.query || previous.status !== applied.status) {
    setPrevious(applied);
    setValues(applied);
  }

  return (
    <Form
      action={pagesPath}
      role="search"
      className="flex flex-wrap items-end gap-3"
    >
      <div className="flex min-w-0 flex-[0_1_20rem] flex-col gap-2">
        <Label htmlFor="q">Szukaj</Label>
        <Input
          id="q"
          name="q"
          type="search"
          maxLength={100}
          placeholder="Tytuł lub adres"
          value={values.query}
          onChange={(e) => setValues({ ...values, query: e.target.value })}
          className="h-9 bg-background"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="status">Status</Label>
        <NativeSelect
          id="status"
          name="status"
          value={values.status}
          onChange={(e) => setValues({ ...values, status: e.target.value })}
          className="[&_select]:h-9 [&_select]:bg-background"
        >
          <NativeSelectOption value="">Wszystkie</NativeSelectOption>
          {statusOptions.map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" variant="outline" size="lg">
        Filtruj
      </Button>
      {(applied.query || applied.status) && (
        <Link
          href={pagesPath}
          className={buttonVariants({ variant: "ghost", size: "lg" })}
        >
          Wyczyść
        </Link>
      )}
    </Form>
  );
}
