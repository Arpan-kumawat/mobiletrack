"use client";

import { useState, useCallback, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { debounce } from "@/lib/utils";
import { Search, UserPlus } from "lucide-react";

export interface CustomerOption {
  _id: string;
  customerId: string;
  name: string;
  phone: string;
  address: string;
  idType: string;
  idNumber: string;
  idImages: { url: string; publicId: string }[];
  selfieImage?: { url: string; publicId: string };
  verifiedByStaff: boolean;
}

interface CustomerSearchProps {
  selected: CustomerOption | null;
  onSelect: (customer: CustomerOption | null) => void;
  onCreateNew: () => void;
}

export function CustomerSearch({
  selected,
  onSelect,
  onCreateNew,
}: CustomerSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CustomerOption[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(
    debounce(async (q: string) => {
      if (q.length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/customers?search=${encodeURIComponent(q)}&limit=10`);
        const data = await res.json();
        setResults(data.customers ?? []);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    search(query);
  }, [query, search]);

  if (selected) {
    return (
      <div className="border rounded-lg p-4 flex justify-between items-start">
        <div>
          <p className="font-medium">{selected.name}</p>
          <p className="text-sm text-muted-foreground">{selected.phone}</p>
          <p className="text-xs text-muted-foreground">{selected.customerId}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => onSelect(null)}>
          Change
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search customer by name, phone, ID..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      {loading && <p className="text-sm text-muted-foreground">Searching...</p>}
      {results.length > 0 && (
        <ul className="border rounded-lg divide-y max-h-48 overflow-y-auto">
          {results.map((c) => (
            <li key={c._id}>
              <button
                type="button"
                className="w-full text-left px-4 py-2 hover:bg-accent text-sm"
                onClick={() => {
                  onSelect(c);
                  setQuery("");
                  setResults([]);
                }}
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-muted-foreground ml-2">{c.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button type="button" variant="outline" size="sm" onClick={onCreateNew}>
        <UserPlus className="h-4 w-4 mr-2" />
        Create new customer
      </Button>
    </div>
  );
}
