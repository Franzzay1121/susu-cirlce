import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserPlus, Loader2 } from "lucide-react";

interface Props {
  onAdd: (name: string) => void;
  isPending: boolean;
}

export const AddMemberForm = ({ onAdd, isPending }: Props) => {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        placeholder="Enter member name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="bg-secondary border-border flex-1"
      />
      <Button type="submit" disabled={isPending || !name.trim()} className="gap-2 shrink-0">
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
        <span className="hidden sm:inline">Add</span>
      </Button>
    </form>
  );
};
