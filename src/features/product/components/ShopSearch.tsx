"use client";

import { Search, X } from "lucide-react";
import Input from "@/components/ui/Input";

type ShopSearchProps = {
  value: string;
  onSearch: (query: string) => void;
};

export default function ShopSearch({ value, onSearch }: ShopSearchProps) {
  return (
    <form
      role="search"
      className="relative w-full md:w-72"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        onSearch(String(data.get("q") ?? "").trim());
      }}
    >
      <Search
        size={14}
        aria-hidden
        className="absolute top-1/2 left-2.5 -translate-y-1/2 text-foreground/60"
      />
      <Input
        type="text"
        name="q"
        aria-label="Search products"
        placeholder="Search products..."
        defaultValue={value}
        enterKeyHint="search"
        className="pr-8 pl-8.5"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onSearch("")}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-foreground/60 hover:text-foreground"
        >
          <X size={14} />
        </button>
      )}
    </form>
  );
}