/**
 * Publish, with one line on what happens next: the website rebuilds on publish (api/publish.ts → Vercel deploy
 * hook), so editors know when to expect their change rather than wondering whether it worked.
 */
import { useToast } from '@sanity/ui/toast';
import type { DocumentActionComponent } from 'sanity';

// the public preview (/cms-preview/, scripts/build-cms-preview.mjs) changes nothing real, and says so
const NOTE = process.env.SANITY_STUDIO_PREVIEW === '1' ? 'This is the preview: the change is saved in this browser only, and the website doesn’t change.' : 'The website updates in about 1 to 2 minutes.';

export function withLiveNote(publish: DocumentActionComponent): DocumentActionComponent {
  const Publish: DocumentActionComponent = (props) => {
    const toast = useToast();
    const d = publish(props);
    if (!d) return d;
    return {
      ...d,
      onHandle: () => {
        d.onHandle?.();
        toast.push({ status: 'success', title: 'Published', description: NOTE, duration: 6000 });
      },
    };
  };
  Publish.action = publish.action;
  return Publish;
}
