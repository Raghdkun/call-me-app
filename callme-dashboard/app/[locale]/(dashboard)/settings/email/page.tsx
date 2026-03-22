'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PageSkeleton } from '@/components/common/loading-skeletons';
import { useSettings, useUpdateSettings } from '@/hooks/useSettings';
import { toast } from 'sonner';
import { Mail, Send } from 'lucide-react';

interface SmtpSettings {
  host: string;
  port: number;
  username: string;
  password: string;
  encryption: string;
  from_name: string;
  from_email: string;
}

interface EmailTemplate {
  key: string;
  subject: string;
  body: string;
}

const TEMPLATE_KEYS = [
  'order_confirmation', 'order_shipped', 'order_delivered', 'order_cancelled',
  'welcome_email', 'password_reset', 'account_verification', 'review_request',
  'low_stock_alert', 'newsletter',
];

export default function EmailSettingsPage() {
  const t = useTranslations('settings');
  const { data: settings, isLoading } = useSettings('email');
  const updateMutation = useUpdateSettings('email');
  const [activeTemplate, setActiveTemplate] = useState(TEMPLATE_KEYS[0]);

  const smtpForm = useForm<SmtpSettings>({
    defaultValues: {
      host: '', port: 587, username: '', password: '',
      encryption: 'tls', from_name: '', from_email: '',
    },
  });

  const templateForm = useForm<EmailTemplate>({
    defaultValues: { key: '', subject: '', body: '' },
  });

  const [templates, setTemplates] = useState<Record<string, EmailTemplate>>({});

  useEffect(() => {
    if (settings?.smtp) smtpForm.reset(settings.smtp);
    if (settings?.templates) {
      const map: Record<string, EmailTemplate> = {};
      settings.templates.forEach((t: EmailTemplate) => { map[t.key] = t; });
      setTemplates(map);
    }
  }, [settings, smtpForm]);

  useEffect(() => {
    const tpl = templates[activeTemplate];
    if (tpl) {
      templateForm.reset(tpl);
    } else {
      templateForm.reset({ key: activeTemplate, subject: '', body: '' });
    }
  }, [activeTemplate, templates, templateForm]);

  const onSaveSmtp = (data: SmtpSettings) => {
    updateMutation.mutate({ smtp: data, templates: Object.values(templates) }, {
      onSuccess: () => toast.success(t('saved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  const onSaveTemplate = (data: EmailTemplate) => {
    const updated = { ...templates, [activeTemplate]: { ...data, key: activeTemplate } };
    setTemplates(updated);
    updateMutation.mutate({ smtp: smtpForm.getValues(), templates: Object.values(updated) }, {
      onSuccess: () => toast.success(t('templateSaved')),
      onError: () => toast.error(t('saveFailed')),
    });
  };

  const onTestEmail = () => {
    toast.info('Sending test email...');
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t('email')}</h1>
      </div>

      <Tabs defaultValue="smtp">
        <TabsList>
          <TabsTrigger value="smtp"><Mail className="mr-2 h-4 w-4" />{t('smtpSettings')}</TabsTrigger>
          <TabsTrigger value="templates"><Send className="mr-2 h-4 w-4" />{t('emailTemplates')}</TabsTrigger>
        </TabsList>

        <TabsContent value="smtp" className="space-y-6">
          <Form {...smtpForm}>
            <form onSubmit={smtpForm.handleSubmit(onSaveSmtp)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('smtpConfiguration')}</CardTitle>
                  <CardDescription>{t('smtpConfigDesc')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <FormField control={smtpForm.control} name="host" render={({ field }) => (
                      <FormItem><FormLabel>{t('smtpHost')}</FormLabel><FormControl><Input placeholder="smtp.example.com" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={smtpForm.control} name="port" render={({ field }) => (
                      <FormItem><FormLabel>{t('smtpPort')}</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={smtpForm.control} name="username" render={({ field }) => (
                      <FormItem><FormLabel>{t('smtpUsername')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={smtpForm.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>{t('smtpPassword')}</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={smtpForm.control} name="encryption" render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('encryption')}</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="tls">TLS</SelectItem>
                            <SelectItem value="ssl">SSL</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>{t('sender')}</CardTitle></CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <FormField control={smtpForm.control} name="from_name" render={({ field }) => (
                    <FormItem><FormLabel>{t('fromName')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={smtpForm.control} name="from_email" render={({ field }) => (
                    <FormItem><FormLabel>{t('fromEmail')}</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </CardContent>
              </Card>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={onTestEmail}><Send className="mr-2 h-4 w-4" />{t('sendTestEmail')}</Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? t('saving') : t('saveChanges')}
                </Button>
              </div>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
            <Card>
              <CardContent className="p-2">
                <div className="space-y-1">
                  {TEMPLATE_KEYS.map((key) => (
                    <Button
                      key={key}
                      variant={activeTemplate === key ? 'default' : 'ghost'}
                      className="w-full justify-start text-sm"
                      size="sm"
                      onClick={() => setActiveTemplate(key)}
                    >
                      {key.replace(/_/g, ' ')}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Form {...templateForm}>
              <form onSubmit={templateForm.handleSubmit(onSaveTemplate)} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="capitalize">{activeTemplate.replace(/_/g, ' ')}</CardTitle>
                    <CardDescription>{t('templateDesc')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField control={templateForm.control} name="subject" render={({ field }) => (
                      <FormItem><FormLabel>{t('subject')}</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={templateForm.control} name="body" render={({ field }) => (
                      <FormItem><FormLabel>{t('body')}</FormLabel><FormControl><Textarea rows={15} className="font-mono text-sm" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="rounded-lg bg-muted p-3 text-sm">
                      <p className="font-medium mb-1">{t('availableVariables')}:</p>
                      <code className="text-xs">{'{{customer_name}}, {{order_number}}, {{order_total}}, {{store_name}}, {{tracking_url}}'}</code>
                    </div>
                  </CardContent>
                </Card>
                <div className="flex justify-end">
                  <Button type="submit" disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? t('saving') : t('saveTemplate')}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
