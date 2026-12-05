"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { MapPin, Plus, TriangleAlertIcon } from "lucide-react";

import { createLocalityAction } from "@/actions/master/create-locality.action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LocationsManager({ locationData }) {
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [pincode, setPincode] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const cities = locationData.cities.filter((c) => c.stateId === stateId);
  const localities = locationData.localities.filter((l) => l.cityId === cityId);
  const selectedCity = locationData.cities.find((c) => c.id === cityId);

  function handleAdd() {
    startTransition(async () => {
      const result = await createLocalityAction(cityId, { name, pincode });
      if (result.success) {
        setOpen(false);
        setName("");
        setPincode("");
        setError("");
        setTimeout(() => toast.success(result.message), 150);
      } else {
        setError(result.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>State</Label>
          <Select
            value={stateId}
            onValueChange={(value) => {
              setStateId(value);
              setCityId("");
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent>
              {locationData.states.map((state) => (
                <SelectItem key={state.id} value={state.id}>
                  {state.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>City</Label>
          <Select value={cityId} onValueChange={setCityId} disabled={!stateId}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city.id} value={city.id}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {cityId && (
        <div className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <MapPin className="size-4.5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-base font-semibold">{selectedCity?.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {localities.length} localit{localities.length === 1 ? "y" : "ies"}
                </p>
              </div>
            </div>
            <Dialog
              open={open}
              onOpenChange={(next) => {
                setOpen(next);
                if (!next) setError("");
              }}
            >
              <DialogTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                  <Plus className="h-4 w-4" />
                  Add Locality
                </Button>
              </DialogTrigger>
              <DialogContent onInteractOutside={(e) => e.preventDefault()}>
                <DialogHeader>
                  <DialogTitle>Add Locality</DialogTitle>
                  <DialogDescription>Add a new locality under {selectedCity?.name}.</DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="locality-name">Locality Name</Label>
                    <Input
                      id="locality-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Malviya Nagar"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="locality-pincode">Pincode (optional)</Label>
                    <Input
                      id="locality-pincode"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="6-digit pincode"
                      maxLength={6}
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <TriangleAlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleAdd}
                    disabled={isPending || !name.trim()}
                    className="w-full sm:w-auto"
                  >
                    {isPending ? "Adding..." : "Add Locality"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {localities.length === 0 ? (
            <EmptyState
              icon={<MapPin className="size-5" />}
              title="No localities yet"
              description={`Add the first locality under ${selectedCity?.name}.`}
            />
          ) : (
            <div className="flex flex-wrap gap-2">
              {localities.map((locality) => (
                <Badge key={locality.id} variant="outline" className="rounded-full py-1.5 font-normal">
                  {locality.name}
                  {locality.pincode ? ` · ${locality.pincode}` : ""}
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
