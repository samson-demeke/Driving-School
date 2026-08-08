'use client';

import { Loader2, Check, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

/**
 * A sticky save bar shown at the bottom of CMS editor pages.
 */
export function SaveBar({
  saving,
  onSave,
  lastSaved,
}: {
  saving: boolean;
  onSave: () => void;
  lastSaved?: Date | null;
}) {
  return (
    <div className="sticky bottom-0 z-20 mt-8 flex items-center justify-between border-t border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:px-6">
      <div className="text-sm text-muted-foreground">
        {lastSaved ? (
          <span className="flex items-center gap-1.5">
            <Check className="h-4 w-4 text-success" />
            Saved {lastSaved.toLocaleTimeString()}
          </span>
        ) : (
          'Unsaved changes'
        )}
      </div>
      <Button onClick={onSave} disabled={saving}>
        {saving ? (
          <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
        ) : (
          <><Save className="mr-2 h-4 w-4" /> Save Changes</>
        )}
      </Button>
    </div>
  );
}

export function showToastOnSave(error: string | null) {
  if (error) {
    toast.error(`Save failed: ${error}`);
  } else {
    toast.success('Saved successfully');
  }
}
