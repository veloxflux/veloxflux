"use client";

export function PaidToggle({
  id,
  paid,
  action,
  label = "Paid",
}: {
  id: string;
  paid: boolean;
  action: (id: string, paid: boolean) => void;
  label?: string;
}) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-inkdim cursor-pointer">
      <input
        type="checkbox"
        defaultChecked={paid}
        onChange={(e) => action(id, e.target.checked)}
      />
      {label}
    </label>
  );
}
