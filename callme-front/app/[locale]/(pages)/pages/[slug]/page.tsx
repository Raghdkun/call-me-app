import { use } from "react";
import { cmsApi } from "@/lib/api";
import { notFound } from "next/navigation";

export default function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  return <CmsPageContent slug={slug} />;
}

async function CmsPageContent({ slug }: { slug: string }) {
  let page;
  try {
    const res = await cmsApi.getPage(slug);
    page = res.data;
  } catch {
    notFound();
  }

  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl py-8">
      <h1 className="mb-6 text-3xl font-bold text-foreground">{page.title}</h1>
      <div
        className="prose prose-gray max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />
    </div>
  );
}
