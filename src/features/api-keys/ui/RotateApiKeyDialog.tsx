"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_ROTATION_GRACE,
  ROTATION_GRACE_OPTIONS,
  type RotationGraceOption,
} from "@/features/api-keys/utils/api-key-lifetime.helper";

type RotateApiKeyDialogProps = {
  rotateTarget: string | null;
  isRotating: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (graceHours: number) => void;
};

export const RotateApiKeyDialog = ({
  rotateTarget,
  isRotating,
  onOpenChange,
  onConfirm,
}: RotateApiKeyDialogProps) => {
  const open = rotateTarget !== null;
  const [grace, setGrace] = useState<RotationGraceOption>(
    DEFAULT_ROTATION_GRACE,
  );

  useEffect(() => {
    if (open) {
      setGrace(DEFAULT_ROTATION_GRACE);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rotate API key?</DialogTitle>
          <DialogDescription>
            A new key is created with the same access. Choose how long the
            current key keeps working, so you have time to switch your
            integration to the new one.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Label htmlFor="rotation-grace">Current key keeps working for</Label>
          <Select
            value={grace}
            onValueChange={(value) => setGrace(value as RotationGraceOption)}
            disabled={isRotating}
          >
            <SelectTrigger id="rotation-grace" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROTATION_GRACE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {grace === "0" ? (
            <p className="text-sm text-destructive">
              Integrations using the current key stop working right away. Use
              this if the key leaked.
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isRotating}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isRotating}
            onClick={() => onConfirm(Number(grace))}
          >
            {isRotating ? (
              <>
                <Loader2 className="animate-spin" />
                Rotating...
              </>
            ) : (
              "Rotate key"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
