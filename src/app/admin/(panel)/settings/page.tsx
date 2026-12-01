import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { saveSettings } from "@/app/admin/actions";
import PageHeader from "@/components/admin/PageHeader";
import ActionForm from "@/components/admin/ActionForm";
import ImageField from "@/components/admin/ImageField";
import { hintCls, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

function Field({ name, label, value, hint, type = "text", textarea, placeholder }: { name: string; label: string; value: string; hint?: string; type?: string; textarea?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className={labelCls} htmlFor={name}>{label}</label>
      {textarea ? (
        <textarea id={name} name={name} rows={3} defaultValue={value} placeholder={placeholder} className={inputCls} />
      ) : (
        <input id={name} name={name} type={type} defaultValue={value} placeholder={placeholder} className={inputCls} />
      )}
      {hint ? <p className={hintCls}>{hint}</p> : null}
    </div>
  );
}

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section id={id} className="grid gap-6 border-b border-line py-8 lg:grid-cols-[280px_1fr]">
      <div>
        <h2 className="font-bold">{title}</h2>
        <p className="mt-1 text-sm text-ink-2">{description}</p>
      </div>
      <div className="max-w-2xl space-y-5">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Settings" description="Site-wide SEO, branding and integrations." />
      <div className="px-6 pb-12 lg:px-10">
        <ActionForm action={saveSettings} submitLabel="Save settings" className="space-y-0">
          <Section id="general" title="General & SEO defaults" description="Used for the homepage title, default descriptions, canonical URLs and the sitemap.">
            <Field name="siteName" label="Site name" value={s.siteName} />
            <Field name="tagline" label="Tagline" value={s.tagline} hint="Appears in the homepage title: Site name | Tagline." />
            <Field name="siteDescription" label="Homepage meta description" value={s.siteDescription} textarea hint="120–160 characters describing what your blog covers." />
            <Field name="siteUrl" label="Site URL" value={s.siteUrl} type="url" hint="Your live address with https://, no trailing slash. Every canonical URL and the sitemap use it. The NEXT_PUBLIC_SITE_URL environment variable overrides this." />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls} htmlFor="titleSeparator">Title separator</label>
                <select id="titleSeparator" name="titleSeparator" defaultValue={s.titleSeparator} className={inputCls}>
                  {["|", "-", "–", "·", "•", "»"].map((x) => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
              <Field name="postsPerPage" label="Posts per page" value={s.postsPerPage} type="number" />
            </div>
            <Field name="language" label="Content language" value={s.language} placeholder="en-US" hint="Language code of your articles, such as en-US, en-GB or ur. Sets the page language for search engines and screen readers." />
          </Section>

          <Section id="brand" title="Brand" description="Your logo appears in the header and in Organization structured data for Google.">
            <ImageField name="logoUrl" label="Header logo" defaultValue={s.logoUrl} hint="Optional. Without a logo the site name is shown as text." />
            <ImageField name="faviconUrl" label="Favicon (square, at least 192 × 192 px)" defaultValue={s.faviconUrl} hint="The small icon shown in browser tabs and next to your pages in Google's mobile results." />
            <Field name="organizationName" label="Organisation name" value={s.organizationName} />
            <Field name="contactEmail" label="Public contact email" value={s.contactEmail} type="email" hint="Optional. Added to your Organization structured data as a contact point." />
            <ImageField name="organizationLogo" label="Organisation logo for Google (square, at least 112 × 112 px)" defaultValue={s.organizationLogo} />
            <ImageField name="defaultOgImage" label="Default social sharing image (1200 × 630 px)" defaultValue={s.defaultOgImage} hint="Used for pages without their own image. Leave empty to use an automatic title card." />
          </Section>

          <Section id="social" title="Social profiles" description="Linked from the footer and added to Organization schema (sameAs) so Google connects them to your site.">
            <Field name="twitterHandle" label="X (Twitter) handle" value={s.twitterHandle} placeholder="@yourbrand" />
            <Field name="linkedinUrl" label="LinkedIn URL" value={s.linkedinUrl} type="url" />
            <Field name="facebookUrl" label="Facebook URL" value={s.facebookUrl} type="url" />
            <Field name="instagramUrl" label="Instagram URL" value={s.instagramUrl} type="url" />
            <Field name="youtubeUrl" label="YouTube URL" value={s.youtubeUrl} type="url" />
          </Section>

          <Section id="verification" title="Search Console & analytics" description="Verify ownership so you can submit your sitemap and monitor rankings.">
            <Field name="googleVerification" label="Google Search Console verification code" value={s.googleVerification} hint='In Search Console choose "HTML tag" and paste the whole tag or just the content value.' />
            <Field name="bingVerification" label="Bing Webmaster Tools verification code" value={s.bingVerification} hint="Bing also powers DuckDuckGo, Yahoo and ChatGPT search." />
            <Field name="yandexVerification" label="Yandex verification code" value={s.yandexVerification} />
            <Field name="pinterestVerification" label="Pinterest verification code" value={s.pinterestVerification} />
            <Field name="googleAnalyticsId" label="Google Analytics 4 measurement ID" value={s.googleAnalyticsId} placeholder="G-XXXXXXXXXX" />
            <Field name="gtmId" label="Google Tag Manager container ID" value={s.gtmId} placeholder="GTM-XXXXXXX" hint="Optional. Use either Analytics or Tag Manager, not both, to avoid counting visits twice." />
          </Section>

          <Section id="homepage" title="Homepage & newsletter" description="Headline and copy shown on the homepage and in the sign-up band.">
            <Field name="homeHeroTitle" label="Homepage headline (H1)" value={s.homeHeroTitle} />
            <Field name="homeHeroText" label="Homepage intro" value={s.homeHeroText} textarea />
            <Field name="newsletterTitle" label="Newsletter heading" value={s.newsletterTitle} />
            <Field name="newsletterText" label="Newsletter text" value={s.newsletterText} textarea />
            <Field name="footerText" label="Footer text" value={s.footerText} />
          </Section>

          <Section id="crawling" title="Crawling & ads" description="Control what crawlers may fetch, and publish your ads.txt file.">
            <div>
              <label className={labelCls} htmlFor="robotsExtra">Extra paths to block in robots.txt</label>
              <textarea id="robotsExtra" name="robotsExtra" rows={3} defaultValue={s.robotsExtra} placeholder={"/private-page\n/tag/old-topic"} className={`${inputCls} font-mono text-sm`} />
              <p className={hintCls}>One path per line, starting with /. Admin, API and search pages are already blocked.</p>
            </div>
            <label className="flex items-start gap-3">
              <input type="checkbox" name="blockAiBots" defaultChecked={s.blockAiBots === "1"} className="mt-1 h-4 w-4 accent-[var(--color-brand)]" />
              <span>
                <span className="block text-sm font-semibold">Block AI training crawlers</span>
                <span className={hintCls}>Stops GPTBot, Google-Extended, CCBot and similar bots from using your articles to train AI models. Does not affect Google or Bing rankings. Leave off if you want AI assistants to cite you.</span>
              </span>
            </label>
            <div>
              <label className={labelCls} htmlFor="adsTxt">ads.txt content</label>
              <textarea id="adsTxt" name="adsTxt" rows={3} defaultValue={s.adsTxt} placeholder="google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0" className={`${inputCls} font-mono text-sm`} />
              <p className={hintCls}>Paste the line(s) AdSense or your ad network gives you. Served at /ads.txt.</p>
            </div>
          </Section>

          <Section id="advanced" title="Search engine visibility" description="Use while the site is under construction.">
            <label className="flex items-start gap-3">
              <input type="checkbox" name="noindexSite" defaultChecked={s.noindexSite === "1"} className="mt-1 h-4 w-4 accent-[var(--color-brand)]" />
              <span>
                <span className="block text-sm font-semibold">Discourage search engines from indexing this site</span>
                <span className={hintCls}>Adds noindex to every page and blocks crawling in robots.txt. Turn this off at launch.</span>
              </span>
            </label>
          </Section>
          <div className="h-6" />
        </ActionForm>
      </div>
    </>
  );
}
