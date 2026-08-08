'use client';

import { useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, Phone, Calendar } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { ContactSubmission } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function ContactAdmin() {
  const [list, setList] = useState<ContactSubmission[]>([]);
  const [selected, setSelected] = useState<ContactSubmission | null>(null);
  const [open, setOpen] = useState(false);

  const load = () => supabase.from('contact_submissions').select('*').order('created_at', { ascending: false }).then(({ data }) => setList((data as ContactSubmission[]) ?? []));
  useEffect(() => { load(); }, []);

  const view = (m: ContactSubmission) => {
    setSelected(m);
    setOpen(true);
    if (!m.read) {
      supabase.from('contact_submissions').update({ read: true }).eq('id', m.id).then(() => load());
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    await supabase.from('contact_submissions').delete().eq('id', id);
    setOpen(false);
    load();
  };

  const markAllRead = async () => {
    await supabase.from('contact_submissions').update({ read: true }).eq('read', false);
    load();
    toast.success('All marked as read');
  };

  const unread = list.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Contact Messages</h1>
          <p className="mt-1 text-sm text-muted-foreground">{unread} unread of {list.length} total</p>
        </div>
        {unread > 0 && <Button variant="outline" onClick={markAllRead}>Mark all read</Button>}
      </div>

      {list.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <Mail className="mx-auto mb-3 h-10 w-10 opacity-40" />
            No messages yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {list.map((m) => (
            <Card key={m.id} className={`cursor-pointer transition-all hover:shadow-md ${!m.read ? 'border-primary/40 bg-primary/5' : ''}`} onClick={() => view(m)}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${!m.read ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    {!m.read ? <Mail className="h-5 w-5" /> : <MailOpen className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}{m.subject ? ` • ${m.subject}` : ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden text-xs text-muted-foreground sm:flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {new Date(m.created_at).toLocaleDateString()}
                  </span>
                  {!m.read && <Badge className="bg-primary">New</Badge>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Message from {selected?.name}</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="grid gap-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> {selected.email}</div>
                {selected.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> {selected.phone}</div>}
                <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="h-4 w-4" /> {new Date(selected.created_at).toLocaleString()}</div>
              </div>
              {selected.subject && <div><span className="text-xs font-semibold uppercase text-muted-foreground">Subject</span><p className="mt-1 font-medium">{selected.subject}</p></div>}
              <div>
                <span className="text-xs font-semibold uppercase text-muted-foreground">Message</span>
                <p className="mt-1 whitespace-pre-wrap text-foreground/90 leading-relaxed">{selected.message}</p>
              </div>
              <div className="flex justify-between pt-2">
                <Button asChild variant="outline">
                  <a href={`mailto:${selected.email}?subject=Re: ${selected.subject ?? 'Your message'}`}>Reply via Email</a>
                </Button>
                <Button variant="ghost" onClick={() => remove(selected.id)} className="text-destructive hover:text-destructive">
                  <Trash2 className="mr-1.5 h-4 w-4" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
