'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Checkbox } from '../ui/checkbox';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Name muss mindestens 2 Zeichen lang sein.',
  }).max(120),
  company: z.string().min(2, {
    message: 'Unternehmen muss mindestens 2 Zeichen lang sein.',
  }).max(160),
  email: z.string().email({
    message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  }).max(254),
  message: z.string().min(10, {
    message: 'Ihre Nachricht muss mindestens 10 Zeichen lang sein.',
  }).max(5000, {
    message: 'Ihre Nachricht darf höchstens 5000 Zeichen lang sein.',
  }),
  introCall: z.boolean().default(false).optional(),
  website: z.string().max(0).optional(),
});

export default function Contact() {
  const { toast } = useToast();
  const [contactAvailable, setContactAvailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/contact', { cache: 'no-store', signal: controller.signal })
      .then((response) =>
        response.ok
          ? (response.json() as Promise<{ available?: boolean }>)
          : null,
      )
      .then((status) => setContactAvailable(status?.available === true))
      .catch(() => setContactAvailable(false));

    return () => controller.abort();
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      message: '',
      introCall: false,
      website: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Fehler beim Senden der Nachricht');
      }

      toast({
        title: 'Nachricht gesendet!',
        description: 'Vielen Dank! Wir werden uns in Kürze bei Ihnen melden.',
      });
      form.reset();
    } catch (error) {
      toast({
        title: 'Fehler',
        description: 'Die Nachricht konnte nicht versendet werden. Bitte versuchen Sie es später erneut.',
        variant: 'destructive',
      });
    }
  }

  return (
    <section id="contact" className="section-padding bg-card">
      <div className="container-max">
        <h2 className="mb-4 text-center text-3xl font-bold tracking-tight md:text-4xl">
          Kontakt aufnehmen
        </h2>
        <p className="mb-12 text-center text-lg text-muted-foreground">
          Lassen Sie uns über Ihr nächstes Datenprojekt sprechen.
        </p>
        {!contactAvailable && (
          <p role="status" className="mx-auto max-w-xl text-center text-muted-foreground">
            Das Kontaktformular ist derzeit nicht verfügbar. Nachrichten werden
            nicht angenommen.
          </p>
        )}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mx-auto max-w-xl space-y-8"
            hidden={!contactAvailable}
          >
            <div
              aria-hidden="true"
              className="absolute -left-[10000px] h-px w-px overflow-hidden"
            >
              <label htmlFor="contact-website">Website</label>
              <Input
                id="contact-website"
                autoComplete="off"
                tabIndex={-1}
                {...form.register('website')}
              />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ihr Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Max Mustermann" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unternehmen</FormLabel>
                    <FormControl>
                      <Input placeholder="Muster GmbH" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-Mail</FormLabel>
                  <FormControl>
                    <Input placeholder="max@muster.de" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ihr Projekt / Ihre Herausforderung</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Beschreiben Sie kurz Ihr Anliegen..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="introCall"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>
                      Ich möchte einen 30-minütigen Intro-Call buchen
                    </FormLabel>
                    <FormDescription>
                      Wir kontaktieren Sie, um einen Termin zu vereinbaren.
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Wird übermittelt …' : 'Nachricht senden'}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Ihre Angaben verwenden wir nur zur Bearbeitung Ihrer Anfrage.
              Details finden Sie in unserer{' '}
              <Link
                href="/datenschutz"
                className="underline underline-offset-4 hover:text-foreground"
              >
                Datenschutzerklärung
              </Link>
              .
            </p>
          </form>
        </Form>
      </div>
    </section>
  );
}